'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getProductById } from '@/services/product.service';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';

function ProductDetailsContent() {
  const { id } = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [cartError, setCartError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadProduct = async () => {
      if (!id) return;
      setLoading(true);
      setError('');
      try {
        const data = await getProductById(id);
        if (isMounted) {
          setProduct(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load product');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    setCartMessage('');
    setCartError('');

    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }

    setAdding(true);
    try {
      await addItem(product._id, quantity);
      setCartMessage('Added to cart successfully.');
    } catch (err) {
      setCartError(err.message || 'Could not add item to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        Loading product details...
      </p>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900">
          {error || 'Product not found'}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          The product you are looking for may be unavailable or the link may be
          invalid.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const categoryName =
    typeof product.category === 'object' && product.category?.name
      ? product.category.name
      : 'Uncategorized';
  const stockCount = Number(product.stock || 0);
  const isAvailable = product.isActive !== false && stockCount > 0;

  return (
    <div className="space-y-6">
      <Link
        href="/products"
        className="inline-block text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        &larr; Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-8 rounded-lg border border-gray-200 bg-white p-6 md:grid-cols-2 md:p-8">
        <div className="aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              {categoryName}
            </span>

            <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-4 text-2xl font-bold text-gray-900">
              ${Number(product.price || 0).toFixed(2)}
            </p>

            <div className="mt-3">
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                  isAvailable
                    ? 'bg-green-50 text-green-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {isAvailable ? `${stockCount} in stock` : 'Out of stock'}
              </span>
            </div>

            <div className="mt-6 border-t border-gray-200 pt-4">
              <h2 className="text-sm font-semibold text-gray-900">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600">
                {product.description}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-gray-200 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="qty" className="text-sm font-medium text-gray-700">
                Quantity
              </label>
              <input
                id="qty"
                type="number"
                min={1}
                max={Math.max(1, stockCount)}
                disabled={!isAvailable || adding}
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setQuantity(Number.isNaN(val) || val < 1 ? 1 : val);
                }}
                className="w-20 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none disabled:bg-gray-100"
              />

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isAvailable || adding}
                className="flex-1 rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!isAvailable
                  ? 'Unavailable'
                  : adding
                  ? 'Adding...'
                  : 'Add to Cart'}
              </button>
            </div>

            {cartMessage && (
              <p role="status" className="text-sm text-green-700">
                {cartMessage}{' '}
                <Link href="/cart" className="font-medium underline">
                  View Cart
                </Link>
              </p>
            )}

            {cartError && (
              <p role="alert" className="text-sm text-red-600">
                {cartError}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <p className="py-12 text-center text-sm text-gray-500">
          Loading product details...
        </p>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
