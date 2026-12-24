'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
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
      <p className="py-8 text-sm text-gray-500">Loading dashboard statistics...</p>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {error}
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentOrders = data?.recentOrders || [];
  const lowStockProducts = data?.lowStockProducts || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Store overview and inventory alerts.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-gray-500">
            Total Customers
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {stats.totalCustomers ?? 0}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-gray-500">
            Total Products
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {stats.totalProducts ?? 0}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-gray-500">
            Total Orders
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {stats.totalOrders ?? 0}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium uppercase text-gray-500">
            Paid Revenue
          </p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            ${Number(stats.paidRevenue || 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Recent Orders & Low-Stock Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-gray-700 underline"
            >
              View all
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-200">
              {recentOrders.map((order) => (
                <li
                  key={order._id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="font-medium text-gray-900 hover:underline"
                    >
                      {order.user?.name || order.user?.email || 'Customer'}
                    </Link>
                    <p className="text-xs capitalize text-gray-500">
                      {order.status} &middot; {order.paymentStatus}
                    </p>
                  </div>
                  <span className="font-semibold text-gray-900">
                    ${Number(order.totalAmount || 0).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">
              Low-Stock Products (&le; {stats.lowStockThreshold ?? 5})
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-gray-700 underline"
            >
              Manage
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">
              All active products have healthy stock levels.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-200">
              {lowStockProducts.map((prod) => (
                <li
                  key={prod._id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-gray-900">{prod.name}</p>
                    <p className="text-xs text-gray-500">
                      {prod.category?.name || 'Uncategorized'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      prod.stock === 0
                        ? 'bg-red-50 text-red-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {prod.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

