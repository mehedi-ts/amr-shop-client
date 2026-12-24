'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { EmptyState } from '@/components/ui/Feedback';
import { CloseIcon, MenuIcon } from '@/components/ui/Icons';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const currentTitle =
    ADMIN_LINKS.find((item) =>
      item.href === '/admin'
        ? pathname === '/admin'
        : pathname?.startsWith(item.href)
    )?.label || 'Admin';

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      {/* Mobile Admin Navigation Bar */}
      <div className="rounded-[12px] border border-[#E5E5E5] bg-white p-3 md:hidden">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#666666]">
              Admin Panel
            </p>
            <p className="text-sm font-semibold text-[#111111]">
              {currentTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle admin menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] text-[#111111]"
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="mt-3 grid grid-cols-2 gap-1.5 border-t border-[#E5E5E5] pt-3">
            {ADMIN_LINKS.map((item) => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-[10px] px-3 text-sm font-medium ${
                    isActive
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F7F7F7] text-[#111111]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      {/* Desktop Compact Sidebar */}
      <aside className="hidden w-56 shrink-0 md:block">
        <div className="sticky top-24 rounded-[12px] border border-[#E5E5E5] bg-white p-3">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-[#666666]">
            Admin Panel
          </p>
          <nav className="flex flex-col gap-1">
            {ADMIN_LINKS.map((item) => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-[40px] items-center rounded-[10px] px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#111111] text-white'
                      : 'text-[#666666] hover:bg-[#F7F7F7] hover:text-[#111111]'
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
        <p className="py-12 text-center text-sm text-[#666666]">
          Loading admin panel...
        </p>
      }
    >
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}
