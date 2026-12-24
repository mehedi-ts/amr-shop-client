'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { CartIcon, CloseIcon, SearchIcon } from '@/components/ui/Icons';

export default function Navbar() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const pathname = usePathname();
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const mobileInputRef = useRef(null);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    if (!mobileSearchOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSearchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setMobileSearchOpen(false);
    router.push(
      trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products'
    );
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.push('/login');
    } finally {
      setLoggingOut(false);
    }
  };

  const isAdminRoute = pathname?.startsWith('/admin');

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 md:h-16">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-[#111111]"
          >
            AMR SHOP
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/"
              className={`text-sm font-medium transition-colors duration-150 ${
                pathname === '/'
                  ? 'text-[#111111]'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              Home
            </Link>
            <Link
              href="/products"
              className={`text-sm font-medium transition-colors duration-150 ${
                pathname?.startsWith('/products')
                  ? 'text-[#111111]'
                  : 'text-[#666666] hover:text-[#111111]'
              }`}
            >
              Shop
            </Link>
          </nav>
        </div>

        {/* Desktop Search */}
        {!isAdminRoute && (
          <form
            onSubmit={handleSearch}
            className="hidden max-w-xs flex-1 items-center md:flex"
          >
            <div className="relative w-full">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search collection..."
                aria-label="Search products"
                className="h-9 w-full rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] pl-9 pr-3 text-sm text-[#111111] placeholder:text-[#666666] transition-colors duration-150 focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </form>
        )}

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-4 md:flex">
          {!loading && isAuthenticated && (
            <>
              <Link
                href="/cart"
                className="inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-sm font-medium text-[#111111] transition-colors duration-150 hover:bg-[#F0F0F0]"
              >
                <CartIcon className="h-4 w-4" />
                <span>Cart ({itemCount})</span>
              </Link>

              <Link
                href="/orders"
                className={`text-sm font-medium transition-colors duration-150 ${
                  pathname?.startsWith('/orders')
                    ? 'text-[#111111]'
                    : 'text-[#666666] hover:text-[#111111]'
                }`}
              >
                Orders
              </Link>

              <Link
                href="/profile"
                className={`text-sm font-medium transition-colors duration-150 ${
                  pathname === '/profile'
                    ? 'text-[#111111]'
                    : 'text-[#666666] hover:text-[#111111]'
                }`}
              >
                {user?.name?.split(' ')[0] || 'Account'}
              </Link>

              {user?.role === 'admin' && (
                <Link
                  href="/admin"
                  className={`rounded-[10px] border px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    isAdminRoute
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#111111] hover:bg-[#F7F7F7]'
                  }`}
                >
                  Admin
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-[10px] border border-[#E5E5E5] bg-white px-3 py-1.5 text-sm font-medium text-[#111111] transition-colors duration-150 hover:bg-[#F7F7F7] disabled:opacity-50"
              >
                {loggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </>
          )}

          {!loading && !isAuthenticated && (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-[#666666] transition-colors duration-150 hover:text-[#111111]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-[10px] bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-black/85"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Compact Top Bar Actions */}
        <div className="flex items-center gap-1.5 md:hidden">
          {!isAdminRoute && (
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-[#111111] transition-colors hover:bg-[#F0F0F0]"
            >
              {mobileSearchOpen ? (
                <CloseIcon className="h-5 w-5" />
              ) : (
                <SearchIcon className="h-5 w-5" />
              )}
            </button>
          )}
          {!loading && isAuthenticated && user?.role === 'admin' && (
            <Link
              href={isAdminRoute ? '/' : '/admin'}
              className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#E5E5E5] px-3 text-xs font-medium text-[#111111]"
            >
              {isAdminRoute ? 'Storefront' : 'Admin'}
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Expandable Search Drawer */}
      {mobileSearchOpen && !isAdminRoute && (
        <div className="border-t border-[#E5E5E5] bg-white px-4 py-3 md:hidden">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
              <input
                ref={mobileInputRef}
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] pl-9 pr-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] rounded-[10px] bg-[#111111] px-4 text-sm font-medium text-white"
            >
              Go
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
