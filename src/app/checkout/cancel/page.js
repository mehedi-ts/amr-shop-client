import Link from 'next/link';
import Badge from '@/components/ui/Badge';

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-lg rounded-[12px] border border-[#E5E5E5] bg-white p-8 text-center">
      <Badge variant="neutral">Checkout Cancelled</Badge>
      <h1 className="mt-3 text-2xl font-semibold text-[#111111]">
        Payment not completed
      </h1>
      <p className="mt-2 text-sm text-[#666666]">
        You cancelled the Stripe checkout session. Your cart items are still
        saved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/cart"
          className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
        >
          Return to Cart
        </Link>
        <Link
          href="/orders"
          className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#111111]"
        >
          View My Orders
        </Link>
      </div>
    </div>
  );
}
