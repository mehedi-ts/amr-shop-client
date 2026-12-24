'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Badge, { getStatusVariant } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Feedback';
import {
  ClipboardIcon,
  CreditCardIcon,
  EditIcon,
  PackageIcon,
  TagIcon,
  UsersIcon,
} from '@/components/ui/Icons';
import Modal from '@/components/ui/Modal';
import ProfileHeader from '@/components/ui/ProfileHeader';
import { useAuth } from '@/hooks/useAuth';
import { getDashboardStats } from '@/services/admin.service';
import { updateProfile } from '@/services/user.service';

const QUICK_MODULES = [
  {
    href: '/admin/products',
    label: 'Products & Discounts',
    description: 'Manage catalog, stock and sale pricing',
    Icon: PackageIcon,
  },
  {
    href: '/admin/categories',
    label: 'Categories',
    description: 'Organize active storefront categories',
    Icon: TagIcon,
  },
  {
    href: '/admin/orders',
    label: 'Orders',
    description: 'Review and update fulfillment status',
    Icon: ClipboardIcon,
  },
  {
    href: '/admin/payments',
    label: 'Payments',
    description: 'Inspect Stripe payment records',
    Icon: CreditCardIcon,
  },
  {
    href: '/admin/users',
    label: 'Users',
    description: 'Manage customer accounts and access',
    Icon: UsersIcon,
  },
];

export default function AdminDashboardPage() {
  const { user, setUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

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

  const handleOpenEdit = () => {
    setProfileError('');
    setProfileSuccess('');
    setNameInput(user?.name || '');
    setEditOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!nameInput.trim()) {
      setProfileError('Name cannot be empty.');
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await updateProfile({ name: nameInput.trim() });
      if (setUser && updated) {
        setUser(updated);
      }
      setProfileSuccess('Profile updated successfully.');
      setEditOpen(false);
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <p className="py-8 text-sm text-[#666666]">
        Loading admin dashboard...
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
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
          Admin Dashboard
        </p>
      </div>

      <ProfileHeader
        name={user?.name || 'Admin'}
        email={user?.email}
        image={user?.avatar || user?.image}
        badge={user?.role === 'admin' ? 'Admin' : user?.role}
        subtitle="Welcome back. Manage products, discounts, categories, orders and customers."
        action={
          <button
            type="button"
            onClick={handleOpenEdit}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F7F7F7] sm:w-auto"
          >
            <EditIcon className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>
        }
      />

      <Alert type="success">{profileSuccess}</Alert>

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

      <section aria-label="Store management" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {QUICK_MODULES.map(({ href, label, description, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-start gap-3 rounded-[12px] border border-[#E5E5E5] bg-white p-4 transition-colors hover:border-[#111111]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] text-[#111111]">
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#111111]">{label}</p>
              <p className="mt-0.5 text-xs text-[#666666]">{description}</p>
            </div>
          </Link>
        ))}
      </section>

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

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Admin Profile"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Alert type="error">{profileError}</Alert>

          <div>
            <label
              htmlFor="admin-name"
              className="block text-sm font-medium text-[#111111]"
            >
              Full Name
            </label>
            <input
              id="admin-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-[#111111]"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] px-3 text-sm text-[#666666]"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#111111] hover:bg-[#F7F7F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProfile}
              className="min-h-[44px] rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white hover:bg-black/85 disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
