'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/payments', label: 'Payments' },
  { href: '/admin/users', label: 'Users' },
];

function AdminLayoutContent({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        Checking admin access...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">Admin Access Required</h1>
        <p className="mt-2 text-sm text-gray-600">
          Please log in with an admin account to continue.
        </p>
        <Link
          href={`/login?redirect=${encodeURIComponent(pathname || '/admin')}`}
          className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Login
        </Link>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-red-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-red-700">Access Denied</h1>
        <p className="mt-2 text-sm text-gray-600">
          You do not have permission to view the admin area.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <aside className="w-full shrink-0 md:w-56">
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Admin Panel
          </p>
          <nav className="flex flex-wrap gap-1 md:flex-col">
            {ADMIN_LINKS.map((item) => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <Suspense
      fallback={
        <p className="py-12 text-center text-sm text-gray-500">
          Loading admin panel...
        </p>
      }
    >
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}

