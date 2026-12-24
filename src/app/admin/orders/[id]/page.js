'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Badge, { getStatusVariant } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Feedback';
import { getAdminOrderById, updateAdminOrderStatus } from '@/services/admin.service';

function getAllowedNextStatuses(order) {
  if (!order) return [];
  if (order.status === 'pending') {
    return order.paymentStatus === 'paid' ? ['processing'] : ['cancelled'];
  }
  if (order.status === 'processing') {
    return order.paymentStatus === 'paid' ? ['shipped'] : [];
  }
  if (order.status === 'shipped') {
    return ['delivered'];
  }
  return [];
}

function AdminOrderDetailsContent() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    const loadOrder = async () => {
      try {
        const data = await getAdminOrderById(id);
        if (isMounted) {
          setOrder(data);
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load order');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadOrder();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleStatusUpdate = async (nextStatus) => {
    if (!order || updating) return;
    setError('');
    setStatusMessage('');
    setUpdating(true);
    try {
      const updated = await updateAdminOrderStatus(order._id, nextStatus);
      setOrder(updated);
      setStatusMessage(`Order status updated to '${nextStatus}'.`);
    } catch (err) {
      setError(err.message || 'Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-[#666666]">Loading order...</p>;
  }

  if (error && !order) {
    return <Alert type="error">{error}</Alert>;
  }

  const nextStatuses = getAllowedNextStatuses(order);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#666666] hover:text-[#111111]"
      >
        &larr; Back to Orders
      </Link>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{statusMessage}</Alert>

      <div className="space-y-6 rounded-[12px] border border-[#E5E5E5] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div className="min-w-0">
            <h1 className="truncate font-mono text-base font-semibold text-[#111111] sm:text-xl">
              Order #{order._id}
            </h1>
            <p className="mt-1 text-sm text-[#666666]">
              {order.user?.name} ({order.user?.email})
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant={getStatusVariant(order.status)}>
              Order: {order.status}
            </Badge>
            <Badge variant={getStatusVariant(order.paymentStatus)}>
              Payment: {order.paymentStatus}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#666666]">
              Items
            </h2>
            <ul className="mt-3 divide-y divide-[#E5E5E5] text-sm">
              {(order.items || []).map((item, idx) => (
                <li key={idx} className="flex justify-between py-2.5">
                  <span className="text-[#111111]">
                    {item.name} &times; {item.quantity}
                  </span>
                  <span className="font-medium text-[#111111]">
                    ${(Number(item.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-[#E5E5E5] pt-3 font-semibold text-[#111111]">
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
                <div className="mt-2 space-y-1 rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] p-4 text-sm text-[#111111]">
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

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#666666]">
                Update Status
              </h2>
              {nextStatuses.length === 0 ? (
                <p className="mt-2 text-xs text-[#666666]">
                  No further status transitions available.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {nextStatuses.map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusUpdate(st)}
                      className="min-h-[44px] rounded-[10px] bg-[#111111] px-4 text-xs font-medium capitalize text-white hover:bg-black/85 disabled:opacity-50"
                    >
                      Mark as {st}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrderDetailsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[#666666]">Loading order...</p>}>
      <AdminOrderDetailsContent />
    </Suspense>
  );
}
