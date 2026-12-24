'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { EmptyState } from '@/components/ui/Feedback';
import {
  ClipboardIcon,
  CreditCardIcon,
  DashboardIcon,
  PackageIcon,
  TagIcon,
  UsersIcon,
} from '@/components/ui/Icons';
import { useAuth } from '@/hooks/useAuth';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Overview', Icon: DashboardIcon },
  { href: '/admin/products', label: 'Products', Icon: PackageIcon },
  { href: '/admin/categories', label: 'Categories', Icon: TagIcon },
  { href: '/admin/orders', label: 'Orders', Icon: ClipboardIcon },
  { href: '/admin/payments', label: 'Payments', Icon: CreditCardIcon },
  { href: '/admin/users', label: 'Users', Icon: UsersIcon },
];

function AdminLayoutContent({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-[#666666]">
        Checking admin access...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Admin Access Required"
        description="Please log in with an admin account to continue."
        action={
          <Link
            href={`/login?redirect=${encodeURIComponent(pathname || '/admin')}`}
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Login
          </Link>
        }
      />
    );
  }

  if (user?.role !== 'admin') {
    return (
      <EmptyState
        title="Access Denied"
        description="You do not have permission to view the admin dashboard."
        action={
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Return Home
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 md:flex-row md:gap-6">
      {/* Mobile Compact Icon + Label Tabs */}
      <div className="md:hidden">
        <nav
          aria-label="Admin navigation"
          className="flex gap-1.5 overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-white p-1.5"
        >
          {ADMIN_LINKS.map(({ href, label, Icon }) => {
            const isActive =
              href === '/admin'
                ? pathname === '/admin'
                : pathname?.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[10px] px-3 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#111111] text-white'
                    : 'text-[#666666] hover:bg-[#F7F7F7] hover:text-[#111111]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Desktop Icon-Based Sidebar */}
      <aside className="hidden w-56 shrink-0 md:block">
        <div className="sticky top-24 rounded-[12px] border border-[#E5E5E5] bg-white p-3">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-[#666666]">
            Admin Dashboard
          </p>
          <nav aria-label="Admin sidebar" className="flex flex-col gap-1">
            {ADMIN_LINKS.map(({ href, label, Icon }) => {
              const isActive =
                href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex min-h-[42px] items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#111111] text-white'
                      : 'text-[#666666] hover:bg-[#F7F7F7] hover:text-[#111111]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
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
        <p className="py-12 text-center text-sm text-[#666666]">
          Loading admin dashboard...
        </p>
      }
    >
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}
