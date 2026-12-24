'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Badge, { getStatusVariant } from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import { getAdminPayments } from '@/services/admin.service';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadPayments = async () => {
      try {
        const res = await getAdminPayments({ page, limit: 10, status });
        if (isMounted) {
          setPayments(res?.items || []);
          setPagination(res?.pagination || { page: 1, totalPages: 1, total: 0 });
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load payments');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadPayments();
    return () => {
      isMounted = false;
    };
  }, [page, status]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[30px]">
          Payments
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Read-only view of Stripe Checkout payment attempts.
        </p>
      </div>

      <div className="rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] p-4">
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          aria-label="Filter by payment status"
          className="h-11 rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111]"
        >
          <option value="">All Payment Statuses</option>
          <option value="pending">Pending</option>
          <option value="succeeded">Succeeded</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <Alert type="error">{error}</Alert>

      {loading ? (
        <p className="text-sm text-[#666666]">Loading payments...</p>
      ) : payments.length === 0 ? (
        <EmptyState title="No payment records found" />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {payments.map((pay) => (
              <div
                key={pay._id}
                className="space-y-2 rounded-[12px] border border-[#E5E5E5] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#111111]">
                      {pay.user?.name || 'User'}
                    </p>
                    <p className="truncate text-xs text-[#666666]">
                      {pay.user?.email}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-[#111111]">
                    ${Number(pay.amount || 0).toFixed(2)}{' '}
                    <span className="text-xs uppercase text-[#666666]">
                      {pay.currency}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant={getStatusVariant(pay.status)}>
                    {pay.status}
                  </Badge>
                  {pay.order?._id && (
                    <Link
                      href={`/admin/orders/${pay.order._id}`}
                      className="text-xs font-medium text-[#111111] underline"
                    >
                      View Order
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E5E5] bg-[#F7F7F7] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Currency</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {payments.map((pay) => (
                  <tr key={pay._id} className="hover:bg-[#F7F7F7]">
                    <td className="px-4 py-3 font-mono text-xs">
                      {pay.order?._id ? (
                        <Link
                          href={`/admin/orders/${pay.order._id}`}
                          className="text-[#111111] underline"
                        >
                          {pay.order._id}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#111111]">
                        {pay.user?.name || 'User'}
                      </p>
                      <p className="text-xs text-[#666666]">
                        {pay.user?.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#111111]">
                      ${Number(pay.amount || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 uppercase text-[#666666]">
                      {pay.currency}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getStatusVariant(pay.status)}>
                        {pay.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#666666]">
                      {new Date(pay.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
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
