'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import GoogleAuthButton from '@/components/GoogleAuthButton';
import { Alert } from '@/components/ui/Feedback';
import { useAuth } from '@/hooks/useAuth';

function getSafeRedirectPath(rawPath, fallback = '/profile') {
  if (
    typeof rawPath === 'string' &&
    rawPath.startsWith('/') &&
    !rawPath.startsWith('//')
  ) {
    return rawPath;
  }
  return fallback;
}

function LoginForm() {
  const { login, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = getSafeRedirectPath(searchParams.get('redirect'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace(redirectPath);
    }
  }, [loading, isAuthenticated, redirectPath, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      router.push(redirectPath);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || isAuthenticated) {
    return (
      <p className="py-12 text-center text-sm text-[#666666]">Loading...</p>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-[14px] border border-[#E5E5E5] bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-semibold text-[#111111]">Sign in</h1>
      <p className="mt-1 text-sm text-[#666666]">
        Welcome back to Amr Shop.
      </p>

      <Alert type="error" className="mt-4">
        {error}
      </Alert>

      <div className="mt-6">
        <GoogleAuthButton
          disabled={submitting}
          onError={(msg) => setError(msg)}
          onSuccess={() => router.push(redirectPath)}
        />
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E5E5E5]" />
        <span className="text-xs font-medium uppercase tracking-wider text-[#666666]">
          or
        </span>
        <div className="h-px flex-1 bg-[#E5E5E5]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-[#111111]"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-[#111111]"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] w-full rounded-[10px] bg-[#111111] px-4 text-sm font-medium text-white transition-colors hover:bg-black/85 disabled:opacity-50"
        >
          {submitting ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-[#666666]">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-medium text-[#111111] underline">
          Create account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <p className="py-12 text-center text-sm text-[#666666]">Loading...</p>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
