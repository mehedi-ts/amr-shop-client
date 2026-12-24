'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Badge, { getStatusVariant } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Feedback';
import { getDashboardStats } from '@/services/admin.service';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadDashboard = async () => {
      try {
        const res = await getDashboardStats();
        if (isMounted) {
          setData(res);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load dashboard');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <p className="py-8 text-sm text-[#666666]">
        Loading dashboard statistics...
      </p>
    );
  }

  if (error) {
    return <Alert type="error">{error}</Alert>;
  }

  const stats = data?.stats || {};
  const recentOrders = data?.recentOrders || [];
  const lowStockProducts = data?.lowStockProducts || [];

  const summaryCards = [
    { label: 'Total Customers', value: stats.totalCustomers ?? 0 },
    { label: 'Total Products', value: stats.totalProducts ?? 0 },
    { label: 'Total Orders', value: stats.totalOrders ?? 0 },
    {
      label: 'Paid Revenue',
      value: `$${Number(stats.paidRevenue || 0).toFixed(2)}`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[30px]">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Live store metrics and inventory alerts.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="rounded-[12px] border border-[#E5E5E5] bg-white p-4 sm:p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
              {card.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-[#111111]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-[12px] border border-[#E5E5E5] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111111]">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-[#666666] underline hover:text-[#111111]"
            >
              View all
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-[#666666]">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#E5E5E5]">
              {recentOrders.map((order) => (
                <li
                  key={order._id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="block truncate font-medium text-[#111111] hover:underline"
                    >
                      {order.user?.name || order.user?.email || 'Customer'}
                    </Link>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge variant={getStatusVariant(order.status)}>
                        {order.status}
                      </Badge>
                      <Badge variant={getStatusVariant(order.paymentStatus)}>
                        {order.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-[#111111]">
                    ${Number(order.totalAmount || 0).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[12px] border border-[#E5E5E5] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111111]">
              Low-Stock Products (&le; {stats.lowStockThreshold ?? 5})
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-[#666666] underline hover:text-[#111111]"
            >
              Manage
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-[#666666]">
              All active products have healthy stock levels.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#E5E5E5]">
              {lowStockProducts.map((prod) => (
                <li
                  key={prod._id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#111111]">
                      {prod.name}
                    </p>
                    <p className="text-xs text-[#666666]">
                      {prod.category?.name || 'General'}
                    </p>
                  </div>
                  <Badge variant={prod.stock === 0 ? 'danger' : 'warning'}>
                    {prod.stock} left
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
