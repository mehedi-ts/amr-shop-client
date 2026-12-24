'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { createCheckout } from '@/services/order.service';

const INITIAL_ADDRESS = {
  fullName: '',
  phone: '',
  addressLine: '',
  city: '',
  postalCode: '',
  country: '',
};

export default function CheckoutPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { items, subtotal, loading: cartLoading } = useCart();

  const [shippingAddress, setShippingAddress] = useState(INITIAL_ADDRESS);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
  };

  const hasUnavailableItems = items.some(
    (item) => !item.isAvailable || item.exceedsStock
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    if (hasUnavailableItems) {
      setError(
        'Some items in your cart are unavailable or exceed available stock. Please update your cart first.'
      );
      return;
    }

    const requiredFields = [
      ['fullName', 'Full name'],
      ['phone', 'Phone number'],
      ['addressLine', 'Address line'],
      ['city', 'City'],
      ['postalCode', 'Postal code'],
      ['country', 'Country'],
    ];

    for (const [key, label] of requiredFields) {
      if (!shippingAddress[key].trim()) {
        setError(`${label} is required.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shippingAddress: {
          fullName: shippingAddress.fullName.trim(),
          phone: shippingAddress.phone.trim(),
          addressLine: shippingAddress.addressLine.trim(),
          city: shippingAddress.city.trim(),
          postalCode: shippingAddress.postalCode.trim(),
          country: shippingAddress.country.trim(),
        },
      };

      const data = await createCheckout(payload);
      if (!data?.checkoutUrl) {
        throw new Error('Checkout URL was not returned by the server');
      }

      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err.message || 'Failed to start checkout');
      setSubmitting(false);
    }
  };

  if (authLoading || cartLoading) {
    return (
      <p className="py-12 text-center text-sm text-[#666666]">
        Loading checkout...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Sign in to checkout"
        description="Please log in to complete your purchase."
        action={
          <Link
            href="/login?redirect=/checkout"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Login
          </Link>
        }
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add products to your cart before checking out."
        action={
          <Link
            href="/products"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Shop Products
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[34px]">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Enter your shipping details to continue to Stripe Test Checkout.
        </p>
      </div>

      <Alert type="error">{error}</Alert>

      {hasUnavailableItems && (
        <Alert type="warning">
          Your cart contains unavailable or over-stock items.{' '}
          <Link href="/cart" className="font-semibold underline">
            Return to Cart
          </Link>{' '}
          to update them before checking out.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[12px] border border-[#E5E5E5] bg-white p-5 sm:p-6 lg:col-span-8"
        >
          <h2 className="text-lg font-semibold text-[#111111]">
            Shipping Address
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-[#111111]"
              >
                Full Name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                value={shippingAddress.fullName}
                onChange={handleChange}
                placeholder="Amr Customer"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-[#111111]"
              >
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={shippingAddress.phone}
                onChange={handleChange}
                placeholder="+8801700000000"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="addressLine"
              className="block text-sm font-medium text-[#111111]"
            >
              Address Line
            </label>
            <input
              id="addressLine"
              name="addressLine"
              type="text"
              autoComplete="street-address"
              value={shippingAddress.addressLine}
              onChange={handleChange}
              placeholder="123 Main Street"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="city"
                className="block text-sm font-medium text-[#111111]"
              >
                City
              </label>
              <input
                id="city"
                name="city"
                type="text"
                autoComplete="address-level2"
                value={shippingAddress.city}
                onChange={handleChange}
                placeholder="Dhaka"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="postalCode"
                className="block text-sm font-medium text-[#111111]"
              >
                Postal Code
              </label>
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                autoComplete="postal-code"
                value={shippingAddress.postalCode}
                onChange={handleChange}
                placeholder="1207"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="country"
                className="block text-sm font-medium text-[#111111]"
              >
                Country
              </label>
              <input
                id="country"
                name="country"
                type="text"
                autoComplete="country-name"
                value={shippingAddress.country}
                onChange={handleChange}
                placeholder="Bangladesh"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || hasUnavailableItems}
            className="min-h-[44px] w-full rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white transition-colors hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Redirecting to Stripe...' : 'Pay with Stripe'}
          </button>
        </form>

        <aside className="h-fit rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] p-6 lg:col-span-4">
          <h2 className="text-lg font-semibold text-[#111111]">
            Order Summary
          </h2>

          <ul className="mt-4 divide-y divide-[#E5E5E5]">
            {items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between gap-2 py-2.5 text-sm"
              >
                <span className="truncate text-[#666666]">
                  {item.name} &times; {item.quantity}
                </span>
                <span className="shrink-0 font-medium text-[#111111]">
                  ${Number(item.lineTotal || 0).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-[#E5E5E5] pt-4 text-base font-semibold text-[#111111]">
            <span>Subtotal</span>
            <span>${Number(subtotal || 0).toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
