'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getProductById } from '@/services/product.service';

function ProductDetailsContent() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
  const inStock = Number(product.stock) > 0;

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
                  inStock
                    ? 'bg-green-50 text-green-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {inStock ? `${product.stock} in stock` : 'Out of stock'}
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
