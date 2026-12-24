'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert, EmptyState } from '@/components/ui/Feedback';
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
      setActionSuccess('Item removed.');
    } catch (err) {
      setActionError(err.message || 'Could not remove item');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear all items from your cart?')) return;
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
      <p className="py-12 text-center text-sm text-[#666666]">
        Loading your cart...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Sign in to view your cart"
        description="Log in to save items and proceed to checkout."
        action={
          <Link
            href="/login?redirect=/cart"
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[34px]">
          Shopping Cart
        </h1>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            disabled={clearing}
            className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] hover:bg-[#F7F7F7] disabled:opacity-50"
          >
            {clearing ? 'Clearing...' : 'Clear Cart'}
          </button>
        )}
      </div>

      <Alert type="error">{actionError || cartError}</Alert>
      <Alert type="success">{actionSuccess}</Alert>

      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Browse our catalog and add items to get started."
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {items.map((item) => {
              const isBusy = busyProductId === item.productId;
              return (
                <div
                  key={item.productId}
                  className="flex flex-col gap-4 rounded-[12px] border border-[#E5E5E5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] p-1.5">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-[#666666]">
                          No image
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.productId}`}
                        className="block truncate text-sm font-semibold text-[#111111] hover:underline sm:text-base"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-sm text-[#666666]">
                        <span className="font-medium text-[#111111]">
                          ${Number(item.price || 0).toFixed(2)}
                        </span>{' '}
                        {item.isOnSale && (
                          <span className="mr-1 text-xs line-through">
                            ${Number(item.originalPrice || 0).toFixed(2)}
                          </span>
                        )}
                        each
                      </p>
                      {!item.isAvailable && (
                        <p className="mt-1 text-xs font-medium text-red-700">
                          {item.unavailableReason || 'Unavailable'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                    <div className="inline-flex items-center rounded-[10px] border border-[#E5E5E5] bg-white">
                      <button
                        type="button"
                        disabled={
                          isBusy || item.quantity <= 1 || !item.isAvailable
                        }
                        onClick={() =>
                          handleQuantityChange(item.productId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="h-11 w-11 text-base font-medium text-[#111111] hover:bg-[#F7F7F7] disabled:opacity-40"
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
                        className="h-11 w-11 text-base font-medium text-[#111111] hover:bg-[#F7F7F7] disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <p className="w-20 text-right text-sm font-semibold text-[#111111] sm:text-base">
                      ${Number(item.lineTotal || 0).toFixed(2)}
                    </p>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemove(item.productId)}
                      className="min-h-[44px] px-2 text-xs font-medium text-[#666666] underline hover:text-red-700 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="h-fit rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] p-6 lg:col-span-4">
            <h2 className="text-lg font-semibold text-[#111111]">
              Order Summary
            </h2>

            <div className="mt-4 flex items-center justify-between border-t border-[#E5E5E5] pt-4 text-base font-semibold text-[#111111]">
              <span>Subtotal</span>
              <span>${Number(subtotal || 0).toFixed(2)}</span>
            </div>

            <Link
              href="/checkout"
              className="mt-6 flex min-h-[44px] w-full items-center justify-center rounded-[10px] bg-[#111111] px-4 text-sm font-medium text-white transition-colors hover:bg-black/85"
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
