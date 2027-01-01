import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E5E5] bg-[#F7F7F7] pb-20 md:pb-0">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <p className="text-sm font-semibold tracking-tight text-[#111111]">
              AMR SHOP
            </p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#666666]">
              A curated monochrome storefront built with Next.js, Express,
              MongoDB, and Stripe Test Mode.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-semibold uppercase tracking-wide text-[#111111]">
              Store
            </p>
            <div className="flex flex-col gap-1.5 text-[#666666]">
              <Link href="/" className="hover:text-[#111111]">
                Home
              </Link>
              <Link href="/products" className="hover:text-[#111111]">
                All Products
              </Link>
              <Link href="/cart" className="hover:text-[#111111]">
                Shopping Cart
              </Link>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-semibold uppercase tracking-wide text-[#111111]">
              Account
            </p>
            <div className="flex flex-col gap-1.5 text-[#666666]">
              <Link href="/profile" className="hover:text-[#111111]">
                Profile
              </Link>
              <Link href="/orders" className="hover:text-[#111111]">
                Order History
              </Link>
              <Link href="/login" className="hover:text-[#111111]">
                Sign In
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E5E5E5] pt-5 text-xs text-[#666666]">
          &copy; 2027 Amr Shop. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
