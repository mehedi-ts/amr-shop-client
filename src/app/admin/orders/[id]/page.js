'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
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
    return <p className="text-sm text-gray-500">Loading order...</p>;
  }

  if (error && !order) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const nextStatuses = getAllowedNextStatuses(order);

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="text-sm font-medium text-gray-600 hover:text-gray-900">
        &larr; Back to Orders
      </Link>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {statusMessage && (
        <div role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {statusMessage}
        </div>
      )}

      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Order #{order._id}</h1>
            <p className="mt-1 text-sm text-gray-600">
              Customer: {order.user?.name} ({order.user?.email})
            </p>
          </div>
          <div className="flex gap-2 text-xs font-medium capitalize">
            <span className="rounded-full bg-gray-100 px-3 py-1">Order: {order.status}</span>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">
              Payment: {order.paymentStatus}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold uppercase text-gray-500">Items</h2>
            <ul className="mt-3 divide-y divide-gray-200 text-sm">
              {(order.items || []).map((item, idx) => (
                <li key={idx} className="flex justify-between py-2">
                  <span>
                    {item.name} &times; {item.quantity}
                  </span>
                  <span className="font-medium">
                    ${(Number(item.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-gray-200 pt-3 font-bold">
              <span>Total</span>
              <span>${Number(order.totalAmount || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold uppercase text-gray-500">Shipping Address</h2>
              {order.shippingAddress && (
                <div className="mt-2 rounded-md bg-gray-50 p-3 text-sm text-gray-700">
                  <p className="font-medium text-gray-900">{order.shippingAddress.fullName}</p>
                  <p>{order.shippingAddress.phone}</p>
                  <p>{order.shippingAddress.addressLine}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase text-gray-500">Update Status</h2>
              {nextStatuses.length === 0 ? (
                <p className="mt-2 text-xs text-gray-500">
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
                      className="rounded-md bg-gray-900 px-4 py-2 text-xs font-medium capitalize text-white hover:bg-gray-800 disabled:opacity-50"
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
    <Suspense fallback={<p className="text-sm text-gray-500">Loading order...</p>}>
      <AdminOrderDetailsContent />
    </Suspense>
  );
}

