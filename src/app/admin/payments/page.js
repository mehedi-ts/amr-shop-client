'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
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
        <h1 className="text-2xl font-bold text-gray-900">Payment Records</h1>
        <p className="mt-1 text-sm text-gray-600">
          Read-only view of Stripe Checkout payment attempts.
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Payment Statuses</option>
          <option value="pending">Pending</option>
          <option value="succeeded">Succeeded</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">Loading payments...</p>
      ) : payments.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">
          No payment records found.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Currency</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payments.map((pay) => (
                <tr key={pay._id}>
                  <td className="px-4 py-3 font-mono text-xs">
                    {pay.order?._id ? (
                      <Link href={`/admin/orders/${pay.order._id}`} className="text-blue-600 hover:underline">
                        {pay.order._id}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{pay.user?.name || 'User'}</p>
                    <p className="text-xs text-gray-500">{pay.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold">${Number(pay.amount || 0).toFixed(2)}</td>
                  <td className="px-4 py-3 uppercase">{pay.currency}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        pay.status === 'succeeded'
                          ? 'bg-green-50 text-green-700'
                          : pay.status === 'failed'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {pay.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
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
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-gray-300 bg-white px-3 py-1 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

