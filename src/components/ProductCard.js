'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingBagPlusIcon } from '@/components/ui/Icons';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';

export default function ProductCard({ product }) {
  const { isAuthenticated } = useAuth();
  const { items, addItem } = useCart();
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [adding, setAdding] = useState(false);

  const categoryName =
    typeof product.category === 'object' && product.category?.name
      ? product.category.name
      : 'Collection';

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

  const stockCount = Number(product.stock || 0);
  const inStock = stockCount > 0;

  const existingCartItem = items.find(
    (item) => (item.product?._id || item.product) === product._id
  );
  const currentCartQty = existingCartItem ? Number(existingCartItem.quantity || 0) : 0;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!inStock || adding) return;

    if (!isAuthenticated) {
      toast.warning('Please log in to add items to your cart.');
      router.push(`/login?redirect=${encodeURIComponent(pathname || '/')}`);
      return;
    }

    if (currentCartQty >= stockCount) {
      toast.error('Maximum available stock already in cart.');
      return;
    }

    setAdding(true);
    try {
      await addItem(product._id, 1);
      toast.success('Added to cart.');
    } catch (err) {
      toast.error(err.message || 'Could not add product to cart.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-white transition-colors duration-200 hover:border-[#111111]">
      <Link
        href={`/products/${product._id}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#F7F7F7] p-3 focus-visible:outline-2 focus-visible:outline-[#111111]"
      >
        {isOnSale && (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#111111] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            -{product.discountPercentage}%
          </span>
        )}
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <Link
          href={`/products/${product._id}`}
          className="block focus-visible:outline-2 focus-visible:outline-[#111111]"
        >
          <p className="truncate text-[11px] font-medium uppercase tracking-wider text-[#666666]">
            {categoryName}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-[#111111] sm:text-[15px]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E5E5E5] pt-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="text-sm font-semibold text-[#111111] sm:text-base">
                ${effectivePrice.toFixed(2)}
              </span>
              {isOnSale && (
                <span className="text-xs text-[#666666] line-through">
                  ${originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <p
              className={`mt-0.5 text-[11px] font-medium ${
                inStock ? 'text-[#666666]' : 'text-red-700'
              }`}
            >
              {inStock ? 'In stock' : 'Sold out'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!inStock || adding}
            aria-label={
              !inStock
                ? `${product.name} is sold out`
                : adding
                  ? `Adding ${product.name} to cart`
                  : `Add ${product.name} to cart`
            }
            title={!inStock ? 'Sold out' : 'Add to cart'}
            className="group/btn relative inline-flex h-11 w-11 shrink-0 items-center justify-center md:h-9 md:w-9 disabled:cursor-not-allowed"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-[10px] border transition-all duration-150 ${
                !inStock
                  ? 'border-[#E5E5E5] bg-[#F7F7F7] text-[#AAAAAA]'
                  : 'border-[#E5E5E5] bg-[#F7F7F7] text-[#111111] group-hover/btn:border-[#CCCCCC] group-hover/btn:bg-[#EFEFEF] group-active/btn:scale-95 group-active/btn:bg-[#E5E5E5]'
              }`}
            >
              {adding ? (
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin rounded-full border-[1.5px] border-[#111111]/20 border-t-[#111111]"
                />
              ) : (
                <ShoppingBagPlusIcon className="h-4 w-4" />
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
