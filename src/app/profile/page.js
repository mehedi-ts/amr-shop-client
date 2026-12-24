'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { getProfile, updateProfile } from '@/services/user.service';

export default function ProfilePage() {
  const { isAuthenticated, loading: authLoading, setUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    let isMounted = true;
    const loadProfile = async () => {
      try {
        const data = await getProfile();
        if (isMounted && data) {
          setProfile(data);
          setName(data.name || '');
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load profile');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [authLoading, isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({ name: name.trim() });
      setProfile(updated);
      setName(updated.name || '');
      if (setUser) {
        setUser(updated);
      }
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        Loading your profile...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">Profile</h1>
        <p className="mt-2 text-sm text-gray-600">
          Please log in to view and manage your profile.
        </p>
        <Link
          href="/login?redirect=/profile"
          className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <Link
          href="/orders"
          className="text-sm font-medium text-gray-700 underline hover:text-gray-900"
        >
          View My Orders
        </Link>
      </div>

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

      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-6">
        <div className="grid grid-cols-1 gap-4 border-b border-gray-200 pb-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase text-gray-500">Email</p>
            <p className="mt-1 font-medium text-gray-900">{profile?.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-gray-500">Role</p>
            <p className="mt-1 font-medium capitalize text-gray-900">{profile?.role}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-gray-500">Account Status</p>
            <p className="mt-1 font-medium text-gray-900">
              {profile?.isBlocked ? 'Blocked' : 'Active'}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase text-gray-500">Member Since</p>
            <p className="mt-1 font-medium text-gray-900">
              {profile?.createdAt
                ? new Date(profile.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                : '—'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}

