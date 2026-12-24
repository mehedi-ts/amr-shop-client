'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Badge from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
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
      try {
        const data = await getProductById(id);
        if (isMounted) {
          setProduct(data);
          setError('');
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
    if (!product || adding) return;
    setCartMessage('');
    setCartError('');

    if (!isAuthenticated) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`
      );
      return;
    }

    setAdding(true);
    try {
      await addItem(product._id, quantity);
      setCartMessage('Added to cart.');
    } catch (err) {
      setCartError(err.message || 'Could not add item to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="aspect-square w-full animate-pulse rounded-[12px] bg-[#F0F0F0]" />
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded bg-[#F0F0F0]" />
          <div className="h-8 w-3/4 animate-pulse rounded bg-[#F0F0F0]" />
          <div className="h-6 w-28 animate-pulse rounded bg-[#F0F0F0]" />
          <div className="h-24 w-full animate-pulse rounded bg-[#F0F0F0]" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <EmptyState
        title={error || 'Product not found'}
        description="This product may be unavailable or the link may be invalid."
        action={
          <Link
            href="/products"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
          >
            Back to Products
          </Link>
        }
      />
    );
  }

  const categoryName =
    typeof product.category === 'object' && product.category?.name
      ? product.category.name
      : 'General';
  const stockCount = Number(product.stock || 0);
  const isAvailable = product.isActive !== false && stockCount > 0;
  const originalPrice = Number(product.price || 0);
  const isOnSale =
    Boolean(product.isOnSale) ||
    (Boolean(product.discountEnabled) &&
      Number(product.discountPercentage) >= 1 &&
      Number(product.discountPercentage) <= 99);
  const effectivePrice =
    product.effectivePrice !== undefined
      ? Number(product.effectivePrice)
      : isOnSale
      ? Math.round(originalPrice * (1 - Number(product.discountPercentage) / 100) * 100) / 100
      : originalPrice;

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <Link
        href="/products"
        className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#666666] hover:text-[#111111]"
      >
        &larr; Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] p-6 md:col-span-6">
          <div className="aspect-square w-full">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-6 md:col-span-6">
          <div className="space-y-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[#666666]">
              {categoryName}
            </p>

            <h1 className="text-[24px] font-semibold leading-tight text-[#111111] md:text-[32px]">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <p className="text-2xl font-semibold text-[#111111]">
                ${effectivePrice.toFixed(2)}
              </p>
              {isOnSale && (
                <>
                  <span className="text-base text-[#666666] line-through">
                    ${originalPrice.toFixed(2)}
                  </span>
                  <Badge variant="dark">-{product.discountPercentage}%</Badge>
                </>
              )}
              <Badge variant={isAvailable ? 'success' : 'danger'}>
                {isAvailable ? `${stockCount} in stock` : 'Out of stock'}
              </Badge>
            </div>

            <div className="border-t border-[#E5E5E5] pt-4">
              <h2 className="text-sm font-semibold text-[#111111]">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[#666666]">
                {product.description}
              </p>
            </div>
          </div>

          {/* Desktop Purchase Controls */}
          <div className="hidden space-y-3 border-t border-[#E5E5E5] pt-5 md:block">
            <div className="flex items-center gap-3">
              <label htmlFor="qty-desktop" className="text-sm font-medium text-[#111111]">
                Quantity
              </label>
              <div className="inline-flex items-center rounded-[10px] border border-[#E5E5E5] bg-white">
                <button
                  type="button"
                  disabled={!isAvailable || adding || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-11 w-11 text-base font-medium text-[#111111] hover:bg-[#F7F7F7] disabled:opacity-40"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!isAvailable || adding || quantity >= stockCount}
                  onClick={() => setQuantity((q) => Math.min(stockCount, q + 1))}
                  aria-label="Increase quantity"
                  className="h-11 w-11 text-base font-medium text-[#111111] hover:bg-[#F7F7F7] disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isAvailable || adding}
                className="min-h-[44px] flex-1 rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white transition-colors hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!isAvailable
                  ? 'Unavailable'
                  : adding
                  ? 'Adding...'
                  : 'Add to Cart'}
              </button>
            </div>

            {cartMessage && (
              <Alert type="success">
                {cartMessage}{' '}
                <Link href="/cart" className="font-semibold underline">
                  View Cart
                </Link>
              </Alert>
            )}
            {cartError && <Alert type="error">{cartError}</Alert>}
          </div>
        </div>
      </div>

      {/* Mobile Feedback */}
      <div className="space-y-2 md:hidden">
        {cartMessage && (
          <Alert type="success">
            {cartMessage}{' '}
            <Link href="/cart" className="font-semibold underline">
              View Cart
            </Link>
          </Alert>
        )}
        {cartError && <Alert type="error">{cartError}</Alert>}
      </div>

      {/* Mobile Sticky Purchase Bar (positioned above fixed bottom nav) */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-[#E5E5E5] bg-white px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center rounded-[10px] border border-[#E5E5E5] bg-white">
            <button
              type="button"
              disabled={!isAvailable || adding || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="h-11 w-11 text-base font-medium text-[#111111] disabled:opacity-40"
            >
              -
            </button>
            <span className="w-8 text-center text-sm font-medium">
              {quantity}
            </span>
            <button
              type="button"
              disabled={!isAvailable || adding || quantity >= stockCount}
              onClick={() => setQuantity((q) => Math.min(stockCount, q + 1))}
              aria-label="Increase quantity"
              className="h-11 w-11 text-base font-medium text-[#111111] disabled:opacity-40"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isAvailable || adding}
            className="min-h-[44px] flex-1 rounded-[10px] bg-[#111111] px-4 text-sm font-medium text-white disabled:opacity-50"
          >
            {!isAvailable
              ? 'Unavailable'
              : adding
              ? 'Adding...'
              : `Add to Cart · $${(effectivePrice * quantity).toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <p className="py-12 text-center text-sm text-[#666666]">
          Loading product details...
        </p>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
