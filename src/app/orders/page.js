'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Badge, { getStatusVariant } from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import { useAuth } from '@/hooks/useAuth';
import { getMyOrders } from '@/services/order.service';

const PAGE_LIMIT = 10;

export default function OrdersPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    let isMounted = true;
    const loadOrders = async () => {
      try {
        const data = await getMyOrders({ page, limit: PAGE_LIMIT });
        if (isMounted) {
          setOrders(data?.items || []);
          setPagination(
            data?.pagination || {
              page,
              limit: PAGE_LIMIT,
              total: 0,
              totalPages: 1,
            }
          );
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load orders');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOrders();
    return () => {
      isMounted = false;
    };
  }, [authLoading, isAuthenticated, page]);

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <p className="py-12 text-center text-sm text-[#666666]">
        Loading your orders...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Sign in to view orders"
        description="Log in to track your orders and payment history."
        action={
          <Link
            href="/login?redirect=/orders"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Login
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[34px]">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Track your purchases and payment status.
        </p>
      </div>

      <Alert type="error">{error}</Alert>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Browse products to place your first order."
          action={
            <Link
              href="/products"
              className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
            >
              Shop Products
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order._id}
                className="flex flex-col gap-4 rounded-[12px] border border-[#E5E5E5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0 space-y-1.5">
                  <p className="truncate font-mono text-xs font-medium text-[#111111] sm:text-sm">
                    Order #{order._id}
                  </p>
                  <p className="text-xs text-[#666666]">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    &middot; {order.items?.length || 0} item(s)
                  </p>
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <Badge variant={getStatusVariant(order.status)}>
                      Order: {order.status}
                    </Badge>
                    <Badge variant={getStatusVariant(order.paymentStatus)}>
                      Payment: {order.paymentStatus}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[#E5E5E5] pt-3 sm:border-t-0 sm:pt-0">
                  <p className="text-base font-semibold text-[#111111]">
                    ${Number(order.totalAmount || 0).toFixed(2)}
                  </p>
                  <Link
                    href={`/orders/${order._id}`}
                    className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#F7F7F7]"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-4">
              <p className="text-sm text-[#666666]">
                Page <strong className="text-[#111111]">{pagination.page}</strong>{' '}
                of{' '}
                <strong className="text-[#111111]">
                  {pagination.totalPages}
                </strong>
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
