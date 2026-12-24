'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Badge, { getStatusVariant } from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import { getAdminOrders } from '@/services/admin.service';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadOrders = async () => {
      try {
        const res = await getAdminOrders({
          page,
          limit: 10,
          status,
          paymentStatus,
        });
        if (isMounted) {
          setOrders(res?.items || []);
          setPagination(res?.pagination || { page: 1, totalPages: 1, total: 0 });
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load orders');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadOrders();
    return () => {
      isMounted = false;
    };
  }, [page, status, paymentStatus]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[30px]">
          Orders
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Review customer orders and manage fulfillment statuses.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] p-4">
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          aria-label="Filter by order status"
          className="h-11 rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111]"
        >
          <option value="">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={paymentStatus}
          onChange={(e) => {
            setPage(1);
            setPaymentStatus(e.target.value);
          }}
          aria-label="Filter by payment status"
          className="h-11 rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111]"
        >
          <option value="">All Payment Statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <Alert type="error">{error}</Alert>

      {loading ? (
        <p className="text-sm text-[#666666]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="No orders match the selected filters."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {orders.map((order) => (
              <div
                key={order._id}
                className="space-y-2.5 rounded-[12px] border border-[#E5E5E5] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#111111]">
                      {order.user?.name || 'Customer'}
                    </p>
                    <p className="truncate font-mono text-xs text-[#666666]">
                      #{order._id}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-[#111111]">
                    ${Number(order.totalAmount || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={getStatusVariant(order.status)}>
                    {order.status}
                  </Badge>
                  <Badge variant={getStatusVariant(order.paymentStatus)}>
                    {order.paymentStatus}
                  </Badge>
                </div>
                <Link
                  href={`/admin/orders/${order._id}`}
                  className="inline-flex min-h-[44px] items-center text-xs font-medium text-[#111111] underline"
                >
                  Manage Order &rarr;
                </Link>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E5E5] bg-[#F7F7F7] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-[#F7F7F7]">
                    <td className="px-4 py-3 font-mono text-xs text-[#666666]">
                      {order._id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#111111]">
                        {order.user?.name || 'User'}
                      </p>
                      <p className="text-xs text-[#666666]">
                        {order.user?.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#111111]">
                      ${Number(order.totalAmount || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getStatusVariant(order.status)}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getStatusVariant(order.paymentStatus)}>
                        {order.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="text-xs font-medium text-[#111111] underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#666666]">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
