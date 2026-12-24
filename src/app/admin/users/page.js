'use client';

import { useEffect, useState } from 'react';
import Badge from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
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
        const res = await getAdminUsers({
          page,
          limit: 10,
          search: appliedSearch,
        });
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
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[30px]">
          Users
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Manage customer and admin accounts.
        </p>
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setAppliedSearch(search.trim());
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="h-11 flex-1 rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
        >
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-[#666666]">Loading users...</p>
      ) : users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {users.map((u) => {
              const isSelf = currentUser?.id === u._id;
              return (
                <div
                  key={u._id}
                  className="space-y-3 rounded-[12px] border border-[#E5E5E5] bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#111111]">
                        {u.name} {isSelf && '(You)'}
                      </p>
                      <p className="truncate text-xs text-[#666666]">
                        {u.email}
                      </p>
                    </div>
                    <Badge variant={u.isBlocked ? 'danger' : 'success'}>
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-2.5">
                    <Badge variant="neutral">{u.role}</Badge>
                    <div className="flex gap-4">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleRoleChange(u)}
                        className="min-h-[44px] text-xs font-medium text-[#111111] underline disabled:opacity-40"
                      >
                        Make {u.role === 'admin' ? 'Customer' : 'Admin'}
                      </button>
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleBlockToggle(u)}
                        className="min-h-[44px] text-xs font-medium text-red-700 underline disabled:opacity-40"
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E5E5] bg-[#F7F7F7] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {users.map((u) => {
                  const isSelf = currentUser?.id === u._id;
                  return (
                    <tr key={u._id} className="hover:bg-[#F7F7F7]">
                      <td className="px-4 py-3 font-medium text-[#111111]">
                        {u.name}{' '}
                        {isSelf && (
                          <span className="text-xs text-[#666666]">(You)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#666666]">{u.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant="neutral">{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={u.isBlocked ? 'danger' : 'success'}>
                          {u.isBlocked ? 'Blocked' : 'Active'}
                        </Badge>
                      </td>
                      <td className="space-x-4 px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleRoleChange(u)}
                          className="text-xs font-medium text-[#111111] underline disabled:opacity-40"
                        >
                          Make {u.role === 'admin' ? 'Customer' : 'Admin'}
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleBlockToggle(u)}
                          className="text-xs font-medium text-red-700 underline disabled:opacity-40"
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
        </>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#666666]">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
