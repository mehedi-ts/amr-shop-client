'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import {
  CartIcon,
  DashboardIcon,
  GridIcon,
  HomeIcon,
  UserIcon,
} from '@/components/ui/Icons';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const { itemCount } = useCart();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const isAdmin = user?.role === 'admin';
  const dashboardHref = isAuthenticated
    ? isAdmin
      ? '/admin'
      : '/profile'
    : '/login';
  const isDashboardActive = isAuthenticated
    ? isAdmin
      ? pathname?.startsWith('/admin')
      : pathname === '/profile' || pathname?.startsWith('/orders')
    : pathname === '/login' || pathname === '/register';

  const tabs = [
    {
      href: '/',
      label: 'Home',
      active: pathname === '/',
      Icon: HomeIcon,
    },
    {
      href: '/products',
      label: 'Products',
      active: pathname?.startsWith('/products'),
      Icon: GridIcon,
    },
    {
      href: '/cart',
      label: 'Cart',
      active: pathname === '/cart',
      Icon: CartIcon,
      badge: isAuthenticated && itemCount > 0 ? itemCount : 0,
    },
    {
      href: dashboardHref,
      label: isAuthenticated ? 'Dashboard' : 'Login',
      active: isDashboardActive,
      Icon: isAuthenticated ? DashboardIcon : UserIcon,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5E5E5] bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid h-16 grid-cols-4 items-center px-2">
        {tabs.map(({ href, label, active, Icon, badge }) => (
          <Link
            key={label}
            href={href}
            className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[10px] px-1 text-[12px] font-medium transition-colors ${
              active
                ? 'bg-[#F0F0F0] text-[#111111]'
                : 'text-[#666666] hover:text-[#111111]'
            }`}
          >
            <span className="relative">
              <Icon filled={active} className="h-5 w-5" />
              {badge > 0 && (
                <span className="absolute -right-2.5 -top-1.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-semibold leading-4 text-white">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </span>
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

