'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { verifyOrderPayment } from '@/services/order.service';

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
      const fetchedOrder = await verifyOrderPayment(orderId);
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
        const fetchedOrder = await verifyOrderPayment(orderId);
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
          // Non-fatal
        }
      }
    };

    clearPurchasedItems();
  }, [order, cartItems, removeItem, updateItem]);

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <p className="py-12 text-center text-sm text-[#666666]">
        Verifying your payment with the server...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-[12px] border border-[#E5E5E5] bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-[#111111]">
          Sign in required
        </h1>
        <p className="mt-2 text-sm text-[#666666]">
          Please log in to verify your order payment status.
        </p>
        <Link
          href={`/login?redirect=${encodeURIComponent(
            orderId ? `/checkout/success?orderId=${orderId}` : '/orders'
          )}`}
          className="mt-5 inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
        >
          Login
        </Link>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-md rounded-[12px] border border-red-200 bg-white p-8 text-center">
        <Badge variant="danger">Verification Failed</Badge>
        <h1 className="mt-3 text-xl font-semibold text-[#111111]">
          Unable to verify payment
        </h1>
        <p className="mt-2 text-sm text-[#666666]">
          {error || 'Order could not be found.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={verifyOrder}
            className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
          >
            Check Payment Status
          </button>
          <Link
            href="/orders"
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#111111]"
          >
            View Orders
          </Link>
        </div>
      </div>
    );
  }

  if (order.paymentStatus === 'paid') {
    return (
      <div className="mx-auto max-w-lg rounded-[12px] border border-[#E5E5E5] bg-white p-8 text-center">
        <Badge variant="success">Payment Confirmed</Badge>
        <h1 className="mt-3 text-2xl font-semibold text-[#111111]">
          Thank you for your order
        </h1>
        <p className="mt-2 text-sm text-[#666666]">
          Your Stripe payment has been verified and your order is recorded.
        </p>

        <div className="mt-5 space-y-1.5 rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] p-4 text-sm text-[#111111]">
          <p>
            <span className="text-[#666666]">Order ID:</span>{' '}
            <span className="font-mono text-xs">{order._id}</span>
          </p>
          <p>
            <span className="text-[#666666]">Total Paid:</span>{' '}
            <strong>${Number(order.totalAmount || 0).toFixed(2)}</strong>
          </p>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/orders/${order._id}`}
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
          >
            View Order
          </Link>
          <Link
            href="/products"
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#111111]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (order.paymentStatus === 'pending') {
    return (
      <div className="mx-auto max-w-lg rounded-[12px] border border-[#E5E5E5] bg-white p-8 text-center">
        <Badge variant="warning">Confirmation Pending</Badge>
        <h1 className="mt-3 text-xl font-semibold text-[#111111]">
          Waiting for payment confirmation
        </h1>
        <p className="mt-2 text-sm text-[#666666]">
          Your cart remains intact until payment is confirmed by the backend.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={verifyOrder}
            className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
          >
            Check Payment Status
          </button>
          <Link
            href={`/orders/${order._id}`}
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#111111]"
          >
            View Order
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-[12px] border border-[#E5E5E5] bg-white p-8 text-center">
      <Badge variant="danger">Payment {order.paymentStatus}</Badge>
      <h1 className="mt-3 text-xl font-semibold text-[#111111]">
        Payment Not Completed
      </h1>
      <p className="mt-2 text-sm text-[#666666]">
        Your payment status is currently <strong>{order.paymentStatus}</strong>.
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
        <p className="py-12 text-center text-sm text-[#666666]">
          Verifying your payment...
        </p>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
