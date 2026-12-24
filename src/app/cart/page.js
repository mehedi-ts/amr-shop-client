'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';

export default function CartPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const {
    items,
    subtotal,
    loading: cartLoading,
    error: cartError,
    updateItem,
    removeItem,
    clearAll,
  } = useCart();

  const [busyProductId, setBusyProductId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setActionError('');
    setActionSuccess('');
    setBusyProductId(productId);
    try {
      await updateItem(productId, newQuantity);
      setActionSuccess('Cart updated.');
    } catch (err) {
      setActionError(err.message || 'Could not update quantity');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleRemove = async (productId) => {
    setActionError('');
    setActionSuccess('');
    setBusyProductId(productId);
    try {
      await removeItem(productId);
      setActionSuccess('Item removed from cart.');
    } catch (err) {
      setActionError(err.message || 'Could not remove item');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClear = async () => {
    setActionError('');
    setActionSuccess('');
    setClearing(true);
    try {
      await clearAll();
      setActionSuccess('Cart cleared.');
    } catch (err) {
      setActionError(err.message || 'Could not clear cart');
    } finally {
      setClearing(false);
    }
  };

  if (authLoading || cartLoading) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        Loading your cart...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">Your Cart</h1>
        <p className="mt-2 text-sm text-gray-600">
          Please log in to view and manage your shopping cart.
        </p>
        <Link
          href="/login?redirect=/cart"
          className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            disabled={clearing}
            className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {clearing ? 'Clearing...' : 'Clear Cart'}
          </button>
        )}
      </div>

      {(cartError || actionError) && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {actionError || cartError}
        </div>
      )}

      {actionSuccess && (
        <div
          role="status"
          className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {actionSuccess}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-10 text-center">
          <p className="text-base font-medium text-gray-900">
            Your cart is empty
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Browse our products and add items to your cart.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const isBusy = busyProductId === item.productId;
              return (
                <div
                  key={item.productId}
                  className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-gray-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                          No image
                        </div>
                      )}
                    </div>

                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        className="font-semibold text-gray-900 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-sm text-gray-600">
                        ${Number(item.price || 0).toFixed(2)} each
                      </p>
                      {!item.isAvailable && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {item.unavailableReason || 'Unavailable'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy || item.quantity <= 1 || !item.isAvailable}
                        onClick={() =>
                          handleQuantityChange(item.productId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="rounded-md border border-gray-300 px-2.5 py-1 text-sm disabled:opacity-40"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={
                          isBusy ||
                          !item.isAvailable ||
                          item.quantity >= item.stock
                        }
                        onClick={() =>
                          handleQuantityChange(item.productId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="rounded-md border border-gray-300 px-2.5 py-1 text-sm disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <p className="w-24 text-right text-sm font-bold text-gray-900">
                      ${Number(item.lineTotal || 0).toFixed(2)}
                    </p>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemove(item.productId)}
                      className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="h-fit rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

            <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4 text-base font-bold text-gray-900">
              <span>Subtotal</span>
              <span>${Number(subtotal || 0).toFixed(2)}</span>
            </div>

            <Link
              href="/checkout"
              className="mt-6 block w-full rounded-md bg-gray-900 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-gray-800"
            >
              Checkout
            </Link>
            <p className="mt-2 text-center text-xs text-gray-500">
              Checkout page will be completed in the next phase.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

