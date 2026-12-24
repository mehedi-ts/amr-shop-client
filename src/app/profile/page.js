'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Badge, { getStatusVariant } from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import {
  ChevronDownIcon,
  ClipboardIcon,
  DashboardIcon,
  EditIcon,
  UserIcon,
} from '@/components/ui/Icons';
import ProfileHeader from '@/components/ui/ProfileHeader';
import { useAuth } from '@/hooks/useAuth';
import {
  cancelMyOrder,
  getMyOrderById,
  getMyOrders,
} from '@/services/order.service';
import { getProfile, updateProfile } from '@/services/user.service';

const ORDERS_LIMIT = 10;

export default function ProfilePage() {
  const { user, isAuthenticated, loading: authLoading, setUser, logout } =
    useAuth();
  const router = useRouter();
  const nameInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Orders state
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: ORDERS_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [orderPage, setOrderPage] = useState(1);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  // Expandable order details state
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [orderDetailsMap, setOrderDetailsMap] = useState({});
  const [loadingDetailId, setLoadingDetailId] = useState(null);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [orderActionMessage, setOrderActionMessage] = useState('');

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    let isMounted = true;

    const loadProfile = async () => {
      try {
        const data = await getProfile();
        if (isMounted && data) {
          setProfile(data);
          setName(data.name || '');
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load profile');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    let isMounted = true;

    const fetchOrders = async () => {
      try {
        const data = await getMyOrders({
          page: orderPage,
          limit: ORDERS_LIMIT,
        });
        if (isMounted) {
          setOrders(data?.items || []);
          setPagination(
            data?.pagination || {
              page: orderPage,
              limit: ORDERS_LIMIT,
              total: 0,
              totalPages: 1,
            }
          );
          setOrdersError('');
        }
      } catch (err) {
        if (isMounted) {
          setOrdersError(err.message || 'Failed to load orders');
        }
      } finally {
        if (isMounted) {
          setOrdersLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [authLoading, isAuthenticated, orderPage]);

  const handleOpenEditTab = () => {
    setError('');
    setSuccess('');
    setName(profile?.name || user?.name || '');
    setActiveTab('profile');
    setTimeout(() => {
      nameInputRef.current?.focus();
    }, 0);
  };

  const handleToggleOrderDetails = async (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(orderId);
    setOrderActionMessage('');

    if (!orderDetailsMap[orderId]) {
      setLoadingDetailId(orderId);
      try {
        const fullOrder = await getMyOrderById(orderId);
        if (fullOrder) {
          setOrderDetailsMap((prev) => ({ ...prev, [orderId]: fullOrder }));
        }
      } catch (err) {
        setOrdersError(err.message || 'Failed to load order details');
      } finally {
        setLoadingDetailId(null);
      }
    }
  };

  const handleCancelOrder = async (orderId) => {
    setCancellingOrderId(orderId);
    setOrderActionMessage('');
    setOrdersError('');
    try {
      const updated = await cancelMyOrder(orderId);
      if (updated) {
        setOrderDetailsMap((prev) => ({ ...prev, [orderId]: updated }));
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, ...updated } : o))
        );
        setOrderActionMessage('Order cancelled successfully.');
      }
    } catch (err) {
      setOrdersError(err.message || 'Failed to cancel order');
    } finally {
      setCancellingOrderId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({ name: name.trim() });
      setProfile(updated);
      setName(updated.name || '');
      if (setUser) {
        setUser(updated);
      }
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (authLoading || (isAuthenticated && loading)) {
    return (
      <p className="py-12 text-center text-sm text-[#666666]">
        Loading your dashboard...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Sign in to view your dashboard"
        description="Log in to manage your profile details and track your orders."
        action={
          <Link
            href="/login?redirect=/profile"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Login
          </Link>
        }
      />
    );
  }

  const activeUser = profile || user;
  const memberSince = activeUser?.createdAt
    ? new Date(activeUser.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '';
  const latestOrder = orders[0] || null;
  const recentOrders = orders.slice(0, 5);

  const tabs = [
    { id: 'overview', label: 'Overview', Icon: DashboardIcon },
    {
      id: 'orders',
      label: pagination.total > 0 ? `My Orders (${pagination.total})` : 'My Orders',
      Icon: ClipboardIcon,
    },
    { id: 'profile', label: 'Profile', Icon: UserIcon },
  ];

  const renderOrderCard = (order) => {
    const isExpanded = expandedOrderId === order._id;
    const detail = orderDetailsMap[order._id] || order;
    const canCancel =
      detail.status === 'pending' && detail.paymentStatus !== 'paid';

    return (
      <div
        key={order._id}
        className="rounded-[12px] border border-[#E5E5E5] bg-white"
      >
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/orders/${order._id}`}
                className="font-mono text-xs font-semibold text-[#111111] hover:underline sm:text-sm"
              >
                Order #{String(order._id).slice(-6).toUpperCase()}
              </Link>
              <span className="text-xs text-[#666666]">
                {order.createdAt
                  ? new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : '—'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant={getStatusVariant(order.status)}>
                {order.status}
              </Badge>
              <Badge variant={getStatusVariant(order.paymentStatus)}>
                {order.paymentStatus}
              </Badge>
              <span className="text-xs text-[#666666]">
                &middot; {order.items?.length || 0}{' '}
                {order.items?.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[#E5E5E5] pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
            <span className="text-sm font-semibold text-[#111111]">
              ${Number(order.totalAmount || 0).toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() => handleToggleOrderDetails(order._id)}
              aria-expanded={isExpanded}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-xs font-medium text-[#111111] transition-colors hover:bg-[#F7F7F7]"
            >
              <span>{isExpanded ? 'Hide Details' : 'Details'}</span>
              <ChevronDownIcon
                className={`h-3.5 w-3.5 transition-transform ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {isExpanded ? (
          <div className="border-t border-[#E5E5E5] bg-[#F7F7F7] p-4">
            {loadingDetailId === order._id ? (
              <p className="text-xs text-[#666666]">Loading order details...</p>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#666666]">
                    Items
                  </p>
                  <ul className="divide-y divide-[#E5E5E5] rounded-[10px] border border-[#E5E5E5] bg-white">
                    {(detail.items || []).map((item, idx) => (
                      <li
                        key={item._id || item.product || idx}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[#111111]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#666666]">
                            Qty {item.quantity} &times; $
                            {Number(item.price || 0).toFixed(2)}
                          </p>
                        </div>
                        <span className="shrink-0 font-semibold text-[#111111]">
                          $
                          {(
                            Number(item.price || 0) * Number(item.quantity || 1)
                          ).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {detail.shippingAddress ? (
                  <div className="rounded-[10px] border border-[#E5E5E5] bg-white p-3 text-xs text-[#666666]">
                    <p className="font-semibold text-[#111111]">
                      Shipping Address
                    </p>
                    <p className="mt-1">
                      {detail.shippingAddress.fullName} &middot;{' '}
                      {detail.shippingAddress.phone}
                    </p>
                    <p>
                      {detail.shippingAddress.addressLine},{' '}
                      {detail.shippingAddress.city}{' '}
                      {detail.shippingAddress.postalCode},{' '}
                      {detail.shippingAddress.country}
                    </p>
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/orders/${order._id}`}
                    className="inline-flex min-h-[40px] items-center rounded-[10px] border border-[#E5E5E5] bg-white px-3.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
                  >
                    Open Order Page &rarr;
                  </Link>

                  {canCancel ? (
                    <button
                      type="button"
                      disabled={cancellingOrderId === order._id}
                      onClick={() => handleCancelOrder(order._id)}
                      className="inline-flex min-h-[40px] items-center rounded-[10px] border border-red-200 bg-red-50 px-3.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                    >
                      {cancellingOrderId === order._id
                        ? 'Cancelling...'
                        : 'Cancel Order'}
                    </button>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
        My Dashboard
      </p>

      <ProfileHeader
        name={activeUser?.name}
        email={activeUser?.email}
        image={activeUser?.avatar || activeUser?.image}
        badge={activeUser?.role === 'admin' ? 'Admin' : undefined}
        subtitle={memberSince ? `Member since ${memberSince}` : undefined}
        action={
          <button
            type="button"
            onClick={handleOpenEditTab}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F7F7F7] sm:w-auto"
          >
            <EditIcon className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>
        }
      />

      {/* Touch-friendly Dashboard Tabs */}
      <nav
        aria-label="Dashboard sections"
        className="grid grid-cols-3 gap-1.5 rounded-[12px] border border-[#E5E5E5] bg-white p-1.5"
      >
        {tabs.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] px-2 text-xs font-medium transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
                isActive
                  ? 'bg-[#111111] text-white'
                  : 'text-[#666666] hover:bg-[#F7F7F7] hover:text-[#111111]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>
      <Alert type="error">{ordersError}</Alert>
      <Alert type="success">{orderActionMessage}</Alert>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' ? (
        <div className="space-y-6">
          <section
            aria-label="Order summary"
            className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
          >
            <div className="rounded-[12px] border border-[#E5E5E5] bg-white p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
                Total Orders
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#111111]">
                {ordersLoading ? '—' : pagination.total}
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E5E5E5] bg-white p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
                Latest Order
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#111111]">
                {ordersLoading
                  ? '—'
                  : latestOrder
                    ? `$${Number(latestOrder.totalAmount || 0).toFixed(2)}`
                    : 'None'}
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E5E5E5] bg-white p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
                Account Status
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <Badge variant={activeUser?.isBlocked ? 'danger' : 'success'}>
                  {activeUser?.isBlocked ? 'Blocked' : 'Active'}
                </Badge>
                <Badge variant="neutral">
                  {activeUser?.role || 'customer'}
                </Badge>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section className="space-y-3 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#111111]">
                  Recent Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-medium text-[#666666] underline hover:text-[#111111]"
                >
                  View All
                </button>
              </div>

              {ordersLoading ? (
                <p className="rounded-[12px] border border-[#E5E5E5] bg-white p-5 text-sm text-[#666666]">
                  Loading recent orders...
                </p>
              ) : recentOrders.length === 0 ? (
                <div className="rounded-[12px] border border-dashed border-[#E5E5E5] bg-white p-6 text-center">
                  <p className="text-sm font-medium text-[#111111]">
                    No orders placed yet
                  </p>
                  <p className="mt-1 text-xs text-[#666666]">
                    Explore our catalog to place your first order.
                  </p>
                  <Link
                    href="/products"
                    className="mt-4 inline-flex min-h-[40px] items-center rounded-[10px] bg-[#111111] px-4 text-xs font-medium text-white"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentOrders.map((order) => renderOrderCard(order))}
                </div>
              )}
            </section>

            <section className="rounded-[12px] border border-[#E5E5E5] bg-white p-5">
              <h2 className="text-base font-semibold text-[#111111]">
                Quick Actions
              </h2>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="flex min-h-[44px] items-center justify-between rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F7F7F7]"
                >
                  <span>My Orders</span>
                  <span className="text-xs text-[#666666]">&rarr;</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenEditTab}
                  className="flex min-h-[44px] items-center justify-between rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F7F7F7]"
                >
                  <span>Edit Profile</span>
                  <span className="text-xs text-[#666666]">&rarr;</span>
                </button>
                <Link
                  href="/cart"
                  className="flex min-h-[44px] items-center justify-between rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F7F7F7]"
                >
                  <span>Shopping Cart</span>
                  <span className="text-xs text-[#666666]">&rarr;</span>
                </Link>
                <Link
                  href="/products"
                  className="flex min-h-[44px] items-center justify-between rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F7F7F7]"
                >
                  <span>Browse Products</span>
                  <span className="text-xs text-[#666666]">&rarr;</span>
                </Link>
                {activeUser?.role === 'admin' ? (
                  <Link
                    href="/admin"
                    className="flex min-h-[44px] items-center justify-between rounded-[10px] border border-[#111111] bg-[#111111] px-4 text-sm font-medium text-white transition-colors hover:bg-black/85"
                  >
                    <span>Admin Dashboard</span>
                    <span className="text-xs text-white/80">&rarr;</span>
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex min-h-[44px] w-full items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#EDEDED]"
                >
                  Sign Out
                </button>
              </div>
            </section>
          </div>
        </div>
      ) : null}

      {/* MY ORDERS TAB */}
      {activeTab === 'orders' ? (
        <section aria-label="My orders" className="space-y-4">
          {ordersLoading ? (
            <p className="rounded-[12px] border border-[#E5E5E5] bg-white p-6 text-center text-sm text-[#666666]">
              Loading your orders...
            </p>
          ) : orders.length === 0 ? (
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
                {orders.map((order) => renderOrderCard(order))}
              </div>

              {pagination.totalPages > 1 ? (
                <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-4">
                  <p className="text-sm text-[#666666]">
                    Page{' '}
                    <strong className="text-[#111111]">
                      {pagination.page}
                    </strong>{' '}
                    of{' '}
                    <strong className="text-[#111111]">
                      {pagination.totalPages}
                    </strong>
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                      className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() =>
                        setOrderPage((p) =>
                          Math.min(pagination.totalPages, p + 1)
                        )
                      }
                      className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </section>
      ) : null}

      {/* PROFILE TAB */}
      {activeTab === 'profile' ? (
        <section
          aria-label="Profile settings"
          className="rounded-[12px] border border-[#E5E5E5] bg-white p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 border-b border-[#E5E5E5] pb-5 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
                Email
              </p>
              <p className="mt-1 truncate font-medium text-[#111111]">
                {activeUser?.email}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
                Role
              </p>
              <div className="mt-1">
                <Badge variant="neutral">{activeUser?.role}</Badge>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
                Member Since
              </p>
              <p className="mt-1 font-medium text-[#111111]">
                {memberSince || '—'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-[#111111]"
                >
                  Full Name
                </label>
                <input
                  ref={nameInputRef}
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email-readonly"
                  className="block text-sm font-medium text-[#111111]"
                >
                  Email Address
                </label>
                <input
                  id="profile-email-readonly"
                  type="email"
                  value={activeUser?.email || ''}
                  disabled
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] px-3 text-sm text-[#666666]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white transition-colors hover:bg-black/85 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#111111] hover:bg-[#F7F7F7]"
              >
                Sign Out
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </div>
  );
}
