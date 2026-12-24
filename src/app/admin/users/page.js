'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  getAdminUsers,
  toggleAdminUserBlock,
  updateAdminUserRole,
} from '@/services/admin.service';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadUsers = async () => {
      try {
        const res = await getAdminUsers({ page, limit: 10, search: appliedSearch });
        if (isMounted) {
          setUsers(res?.items || []);
          setPagination(res?.pagination || { page: 1, totalPages: 1, total: 0 });
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load users');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadUsers();
    return () => {
      isMounted = false;
    };
  }, [page, appliedSearch, reloadKey]);

  const handleRoleChange = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'customer' : 'admin';
    if (!window.confirm(`Change role of "${targetUser.name}" to ${nextRole}?`)) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await updateAdminUserRole(targetUser._id, nextRole);
      setSuccess(`Updated ${targetUser.name}'s role to ${nextRole}.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.message || 'Failed to update role');
    }
  };

  const handleBlockToggle = async (targetUser) => {
    const nextBlocked = !targetUser.isBlocked;
    const label = nextBlocked ? 'block' : 'unblock';
    if (!window.confirm(`Are you sure you want to ${label} "${targetUser.name}"?`)) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await toggleAdminUserBlock(targetUser._id, nextBlocked);
      setSuccess(`User ${targetUser.name} ${label}ed.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.message || `Failed to ${label} user`);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Manage Users</h1>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setAppliedSearch(search.trim());
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-gray-500">Loading users...</p>
      ) : users.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">
          No users found.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((u) => {
                const isSelf = currentUser?.id === u._id;
                return (
                  <tr key={u._id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {u.name} {isSelf && <span className="text-xs text-gray-500">(You)</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.isBlocked ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                        }`}
                      >
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-3">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleRoleChange(u)}
                        className="text-xs font-medium text-blue-600 hover:underline disabled:opacity-40"
                      >
                        Make {u.role === 'admin' ? 'Customer' : 'Admin'}
                      </button>
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleBlockToggle(u)}
                        className="text-xs font-medium text-red-600 hover:underline disabled:opacity-40"
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-gray-300 bg-white px-3 py-1 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

