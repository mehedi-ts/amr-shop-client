'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Badge, { getStatusVariant } from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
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
    if (!window.confirm('Cancel this unpaid pending order?')) return;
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
      <p className="py-12 text-center text-sm text-[#666666]">
        Loading order details...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Sign in to view order"
        description="Please log in to view your order details."
        action={
          <Link
            href={`/login?redirect=${encodeURIComponent(`/orders/${id || ''}`)}`}
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Login
          </Link>
        }
      />
    );
  }

  if (error || !order) {
    return (
      <EmptyState
        title={error || 'Order not found'}
        action={
          <Link
            href="/orders"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
          >
            Back to My Orders
          </Link>
        }
      />
    );
  }

  const canCancel =
    order.status === 'pending' && order.paymentStatus === 'pending';

  return (
    <div className="space-y-6">
      <Link
        href="/orders"
        className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#666666] hover:text-[#111111]"
      >
        &larr; Back to My Orders
      </Link>

      <div className="space-y-6 rounded-[12px] border border-[#E5E5E5] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div className="min-w-0">
            <h1 className="truncate font-mono text-base font-semibold text-[#111111] sm:text-xl">
              Order #{order._id}
            </h1>
            <p className="mt-1 text-xs text-[#666666] sm:text-sm">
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
            <Badge variant={getStatusVariant(order.status)}>
              Order: {order.status}
            </Badge>
            <Badge variant={getStatusVariant(order.paymentStatus)}>
              Payment: {order.paymentStatus}
            </Badge>
          </div>
        </div>

        <Alert type="error">{cancelError}</Alert>
        <Alert type="success">{cancelSuccess}</Alert>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#666666]">
              Items
            </h2>
            <ul className="mt-3 divide-y divide-[#E5E5E5]">
              {(order.items || []).map((item, idx) => (
                <li
                  key={`${item.product}-${idx}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#111111]">{item.name}</p>
                    <p className="text-xs text-[#666666]">
                      ${Number(item.price || 0).toFixed(2)} &times;{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold text-[#111111]">
                    ${(Number(item.price || 0) * item.quantity).toFixed(2)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between border-t border-[#E5E5E5] pt-3 text-base font-semibold text-[#111111]">
              <span>Total</span>
              <span>${Number(order.totalAmount || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#666666]">
                Shipping Address
              </h2>
              {order.shippingAddress && (
                <div className="mt-3 space-y-1 rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] p-4 text-sm text-[#111111]">
                  <p className="font-medium">{order.shippingAddress.fullName}</p>
                  <p className="text-[#666666]">{order.shippingAddress.phone}</p>
                  <p>{order.shippingAddress.addressLine}</p>
                  <p>
                    {order.shippingAddress.city},{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                </div>
              )}
            </div>

            {canCancel && (
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="min-h-[44px] rounded-[10px] border border-red-200 bg-white px-5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Unpaid Order'}
              </button>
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
        <p className="py-12 text-center text-sm text-[#666666]">
          Loading order details...
        </p>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
