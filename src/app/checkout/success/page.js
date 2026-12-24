'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { getMyOrderById } from '@/services/order.service';

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  const { isAuthenticated, loading: authLoading } = useAuth();
  const { items: cartItems, removeItem, updateItem } = useCart();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const clearedRef = useRef(false);

  const verifyOrder = useCallback(async () => {
    if (!orderId) {
      setError('Order ID is missing from the return URL.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const fetchedOrder = await getMyOrderById(orderId);
      setOrder(fetchedOrder);
    } catch (err) {
      setError(err.message || 'Could not verify order payment status');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    let isMounted = true;
    const runVerify = async () => {
      if (!orderId) {
        if (isMounted) {
          setError('Order ID is missing from the return URL.');
          setLoading(false);
        }
        return;
      }

      try {
        const fetchedOrder = await getMyOrderById(orderId);
        if (isMounted) {
          setOrder(fetchedOrder);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Could not verify order payment status');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    runVerify();
    return () => {
      isMounted = false;
    };
  }, [authLoading, isAuthenticated, orderId]);

  // Clear only the purchased items from cart once backend confirms paymentStatus === 'paid'
  useEffect(() => {
    if (
      !order ||
      order.paymentStatus !== 'paid' ||
      clearedRef.current ||
      cartItems.length === 0
    ) {
      return;
    }

    clearedRef.current = true;

    const clearPurchasedItems = async () => {
      for (const purchased of order.items || []) {
        const purchasedProductId =
          typeof purchased.product === 'object'
            ? purchased.product?._id
            : purchased.product;

        const matchingCartItem = cartItems.find(
          (ci) => ci.productId === purchasedProductId
        );

        if (!matchingCartItem) continue;

        try {
          if (matchingCartItem.quantity <= purchased.quantity) {
            await removeItem(matchingCartItem.productId);
          } else {
            await updateItem(
              matchingCartItem.productId,
              matchingCartItem.quantity - purchased.quantity
            );
          }
        } catch {
          // Non-fatal: cart item may already be updated
        }
      }
    };

    clearPurchasedItems();
  }, [order, cartItems, removeItem, updateItem]);

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        Verifying your payment with the server...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">Sign in required</h1>
        <p className="mt-2 text-sm text-gray-600">
          Please log in to verify your order payment status.
        </p>
        <Link
          href={`/login?redirect=${encodeURIComponent(
            orderId ? `/checkout/success?orderId=${orderId}` : '/orders'
          )}`}
          className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Login
        </Link>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-red-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-red-700">
          Unable to verify payment
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          {error || 'Order could not be found.'}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={verifyOrder}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Retry
          </button>
          <Link
            href="/orders"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            View Orders
          </Link>
        </div>
      </div>
    );
  }

  if (order.paymentStatus === 'paid') {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-green-200 bg-white p-8 text-center">
        <h1 className="text-2xl font-bold text-green-700">
          Payment Confirmed
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Thank you for your order! Your payment has been verified.
        </p>
        <div className="mt-4 rounded-md bg-gray-50 p-4 text-sm text-gray-700">
          <p>
            <strong>Order ID:</strong> {order._id}
          </p>
          <p className="mt-1">
            <strong>Total Paid:</strong> ${Number(order.totalAmount || 0).toFixed(2)}
          </p>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/orders/${order._id}`}
            className="rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            View Order Details
          </Link>
          <Link
            href="/products"
            className="rounded-md border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (order.paymentStatus === 'pending') {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-amber-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-amber-800">
          Payment Confirmation Pending
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          We are waiting for Stripe webhook confirmation. Your cart will remain
          untouched until payment is confirmed.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={verifyOrder}
            className="rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Check Payment Status
          </button>
          <Link
            href={`/orders/${order._id}`}
            className="rounded-md border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            View Order
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-lg border border-red-200 bg-white p-8 text-center">
      <h1 className="text-xl font-bold text-red-700">Payment Not Completed</h1>
      <p className="mt-2 text-sm text-gray-600">
        Your payment status is currently <strong>{order.paymentStatus}</strong>.
      </p>
      <div className="mt-6 flex justify-center gap-3">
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
          My Orders
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <p className="py-12 text-center text-sm text-gray-500">
          Verifying your payment...
        </p>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}

