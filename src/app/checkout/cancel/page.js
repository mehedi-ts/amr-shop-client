import Link from 'next/link';

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-gray-200 bg-white p-8 text-center">
      <h1 className="text-2xl font-bold text-gray-900">Checkout Cancelled</h1>
      <p className="mt-2 text-sm text-gray-600">
        Your Stripe payment was not completed. Your cart items are still saved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/cart"
          className="rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Return to Cart
        </Link>
        <Link
          href="/orders"
          className="rounded-md border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          View My Orders
        </Link>
      </div>
    </div>
  );
}

