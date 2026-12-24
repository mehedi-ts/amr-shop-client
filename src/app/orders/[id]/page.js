'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { cancelMyOrder, getMyOrderById } from '@/services/order.service';

function OrderDetailsContent() {
  const { id } = useParams();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState('');

  useEffect(() => {
    if (authLoading || !isAuthenticated || !id) {
      return;
    }

    let isMounted = true;
    const loadOrder = async () => {
      try {
        const data = await getMyOrderById(id);
        if (isMounted) {
          setOrder(data);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load order');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOrder();
    return () => {
      isMounted = false;
    };
  }, [authLoading, isAuthenticated, id]);

  const handleCancelOrder = async () => {
    if (!order || cancelling) return;
    setCancelError('');
    setCancelSuccess('');
    setCancelling(true);
    try {
      const updated = await cancelMyOrder(order._id);
      setOrder(updated);
      setCancelSuccess('Order cancelled successfully.');
    } catch (err) {
      setCancelError(err.message || 'Could not cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        Loading order details...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">Order Details</h1>
        <p className="mt-2 text-sm text-gray-600">
          Please log in to view your order details.
        </p>
        <Link
          href={`/login?redirect=${encodeURIComponent(`/orders/${id || ''}`)}`}
          className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Login
        </Link>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">
          {error || 'Order not found'}
        </h1>
        <Link
          href="/orders"
          className="mt-5 inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  const canCancel =
    order.status === 'pending' && order.paymentStatus === 'pending';

  return (
    <div className="space-y-6">
      <Link
        href="/orders"
        className="inline-block text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        &larr; Back to My Orders
      </Link>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Order #{order._id}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Placed on{' '}
              {new Date(order.createdAt).toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-700">
              Order: {order.status}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                order.paymentStatus === 'paid'
                  ? 'bg-green-50 text-green-700'
                  : order.paymentStatus === 'failed'
                  ? 'bg-red-50 text-red-700'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              Payment: {order.paymentStatus}
            </span>
          </div>
        </div>

        {cancelError && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {cancelError}
          </div>
        )}

        {cancelSuccess && (
          <div
            role="status"
            className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {cancelSuccess}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Items
            </h2>
            <ul className="mt-3 divide-y divide-gray-200">
              {(order.items || []).map((item, idx) => (
                <li
                  key={`${item.product}-${idx}`}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      ${Number(item.price || 0).toFixed(2)} &times;{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold text-gray-900">
                    ${(Number(item.price || 0) * item.quantity).toFixed(2)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
              <span>Total</span>
              <span>${Number(order.totalAmount || 0).toFixed(2)}</span>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Shipping Address
            </h2>
            {order.shippingAddress && (
              <div className="mt-3 space-y-1 rounded-md bg-gray-50 p-4 text-sm text-gray-700">
                <p className="font-medium text-gray-900">
                  {order.shippingAddress.fullName}
                </p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.addressLine}</p>
                <p>
                  {order.shippingAddress.city},{' '}
                  {order.shippingAddress.postalCode}
                </p>
                <p>{order.shippingAddress.country}</p>
              </div>
            )}

            {canCancel && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                  className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  {cancelling ? 'Cancelling...' : 'Cancel Unpaid Order'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <p className="py-12 text-center text-sm text-gray-500">
          Loading order details...
        </p>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}

