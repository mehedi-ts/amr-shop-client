'use client';

import { useState } from 'react';
import Link from 'next/link';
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
      <p className="py-12 text-center text-sm text-gray-500">
        Loading checkout...
      </p>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
        <p className="mt-2 text-sm text-gray-600">
          Please log in to complete your order.
        </p>
        <Link
          href="/login?redirect=/checkout"
          className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Login
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-gray-600">
          Add products to your cart before checking out.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-block rounded-md bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
        <p className="mt-1 text-sm text-gray-600">
          Enter your shipping details to proceed to Stripe Test Checkout.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {hasUnavailableItems && (
        <div
          role="alert"
          className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
        >
          Your cart contains unavailable or over-stock items.{' '}
          <Link href="/cart" className="font-medium underline">
            Return to Cart
          </Link>{' '}
          to fix them before checking out.
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 lg:col-span-2"
        >
          <h2 className="text-lg font-semibold text-gray-900">
            Shipping Address
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-gray-700"
              >
                Full Name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={shippingAddress.fullName}
                onChange={handleChange}
                placeholder="Amr Customer"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700"
              >
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={shippingAddress.phone}
                onChange={handleChange}
                placeholder="+8801700000000"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="addressLine"
              className="block text-sm font-medium text-gray-700"
            >
              Address Line
            </label>
            <input
              id="addressLine"
              name="addressLine"
              type="text"
              value={shippingAddress.addressLine}
              onChange={handleChange}
              placeholder="123 Main Street"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="city"
                className="block text-sm font-medium text-gray-700"
              >
                City
              </label>
              <input
                id="city"
                name="city"
                type="text"
                value={shippingAddress.city}
                onChange={handleChange}
                placeholder="Dhaka"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="postalCode"
                className="block text-sm font-medium text-gray-700"
              >
                Postal Code
              </label>
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                value={shippingAddress.postalCode}
                onChange={handleChange}
                placeholder="1207"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="country"
                className="block text-sm font-medium text-gray-700"
              >
                Country
              </label>
              <input
                id="country"
                name="country"
                type="text"
                value={shippingAddress.country}
                onChange={handleChange}
                placeholder="Bangladesh"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || hasUnavailableItems}
            className="w-full rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Redirecting to Stripe...' : 'Pay with Stripe'}
          </button>
        </form>

        <aside className="h-fit rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

          <ul className="mt-4 divide-y divide-gray-200">
            {items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <span className="text-gray-700">
                  {item.name} &times; {item.quantity}
                </span>
                <span className="font-medium text-gray-900">
                  ${Number(item.lineTotal || 0).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4 text-base font-bold text-gray-900">
            <span>Subtotal</span>
            <span>${Number(subtotal || 0).toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

