'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Badge from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import { useAuth } from '@/hooks/useAuth';
import { getProfile, updateProfile } from '@/services/user.service';

export default function ProfilePage() {
  const { isAuthenticated, loading: authLoading, setUser, logout } = useAuth();
  const router = useRouter();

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

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <p className="py-12 text-center text-sm text-[#666666]">
        Loading your profile...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Sign in to view your profile"
        description="Log in to manage your account details and track your orders."
        action={
          <Link
            href="/login?redirect=/profile"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Login
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[32px]">
          Account
        </h1>
        <Link
          href="/orders"
          className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] hover:bg-[#F7F7F7]"
        >
          Order History
        </Link>
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <div className="space-y-6 rounded-[12px] border border-[#E5E5E5] bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 border-b border-[#E5E5E5] pb-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
              Email
            </p>
            <p className="mt-1 font-medium text-[#111111]">{profile?.email}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
              Role
            </p>
            <div className="mt-1">
              <Badge variant="neutral">{profile?.role}</Badge>
            </div>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
              Status
            </p>
            <div className="mt-1">
              <Badge variant={profile?.isBlocked ? 'danger' : 'success'}>
                {profile?.isBlocked ? 'Blocked' : 'Active'}
              </Badge>
            </div>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
              Member Since
            </p>
            <p className="mt-1 font-medium text-[#111111]">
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
            <label
              htmlFor="name"
              className="block text-sm font-medium text-[#111111]"
            >
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white transition-colors hover:bg-black/85 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#111111] hover:bg-[#F7F7F7] md:hidden"
            >
              Logout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
