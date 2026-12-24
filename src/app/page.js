'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import CategoryVisual from '@/components/ui/CategoryVisual';
import { Alert, EmptyState, LoadingGrid } from '@/components/ui/Feedback';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PackageIcon,
  ShieldCheckIcon,
  UserCheckIcon,
} from '@/components/ui/Icons';
import { getProducts } from '@/services/product.service';
import { getCategories } from '@/services/category.service';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [saleProducts, setSaleProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [arrivalOffset, setArrivalOffset] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadHomeData = async () => {
      try {
        const [productsData, saleData, categoriesData] = await Promise.all([
          getProducts({ page: 1, limit: 12 }),
          getProducts({ page: 1, limit: 8, onSale: true }),
          getCategories({ page: 1, limit: 12 }),
        ]);

        if (isMounted) {
          setProducts(productsData?.items || []);
          setSaleProducts(saleData?.items || []);
          setCategories(categoriesData?.items || []);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load store data');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  const heroProducts = products.slice(0, 4);

  useEffect(() => {
    if (heroProducts.length <= 1 || heroPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroProducts.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [heroProducts.length, heroPaused]);

  const activeHero =
    heroProducts[heroIndex % Math.max(1, heroProducts.length)] || null;

  const getCategoryPreviewImage = (categoryId) => {
    const match = products.find((p) => {
      const pCatId =
        typeof p.category === 'object' ? p.category?._id : p.category;
      return pCatId === categoryId && p.image;
    });
    return match?.image || '';
  };

  // New Arrivals: latest active products (up to 8)
  const newArrivals = products.slice(0, 8);
  const maxArrivalOffset = Math.max(0, newArrivals.length - 4);
  const visibleDesktopArrivals = newArrivals.slice(
    arrivalOffset,
    arrivalOffset + 4
  );

  // Featured Products: avoid duplicating New Arrivals when > 4 products exist
  const featuredProducts =
    products.length > 4 ? products.slice(4, 8) : products.slice(0, 4);

  // Explore the Collection: first active category with a real product image
  const exploreMatch = categories
    .map((cat) => ({
      category: cat,
      product: products.find((p) => {
        const pCatId =
          typeof p.category === 'object' ? p.category?._id : p.category;
        return pCatId === cat._id && p.image;
      }),
    }))
    .find((entry) => Boolean(entry.product));

  return (
    <div className="space-y-12 md:space-y-16">
      {/* Editorial Split Hero */}
      <section
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="overflow-hidden rounded-[14px] border border-[#E5E5E5] bg-[#F7F7F7]"
      >
        <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 md:grid-cols-12 md:p-12">
          <div className="md:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#666666]">
              Amr Shop &middot; Curated Collection
            </p>
            <h1 className="mt-3 text-[28px] font-semibold leading-[1.12] tracking-tight text-[#111111] sm:text-[36px] md:text-[42px]">
              Objects designed for clarity and everyday use.
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#666666] sm:text-base">
              Explore a focused catalog of essentials with straightforward
              pricing, real-time stock, and Stripe Test checkout.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-black/85"
              >
                Shop Collection
              </Link>
              {categories.length > 0 && (
                <a
                  href="#categories"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-white px-5 text-sm font-medium text-[#111111] transition-colors duration-150 hover:bg-[#F0F0F0]"
                >
                  Browse Categories
                </a>
              )}
            </div>
          </div>

          <div className="md:col-span-6">
            {loading ? (
              <div className="aspect-[4/3] w-full animate-pulse rounded-[12px] border border-[#E5E5E5] bg-white" />
            ) : activeHero ? (
              <div className="rounded-[12px] border border-[#E5E5E5] bg-white p-4">
                <Link
                  href={`/products/${activeHero._id}`}
                  className="group block"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[#F7F7F7] p-4">
                    <img
                      key={activeHero._id}
                      src={activeHero.image}
                      alt={activeHero.name}
                      className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#111111]">
                        {activeHero.name}
                      </p>
                      <p className="text-xs text-[#666666]">
                        {typeof activeHero.category === 'object'
                          ? activeHero.category?.name
                          : 'Featured'}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-[#111111]">
                      ${Number(activeHero.price || 0).toFixed(2)}
                    </span>
                  </div>
                </Link>

                {heroProducts.length > 1 && (
                  <div className="mt-3 flex items-center justify-between border-t border-[#E5E5E5] pt-3">
                    <span className="text-[11px] font-medium text-[#666666]">
                      0{heroIndex + 1} / 0{heroProducts.length}
                    </span>
                    <div className="flex gap-1.5">
                      {heroProducts.map((hp, idx) => (
                        <button
                          key={hp._id}
                          type="button"
                          aria-label={`Show featured product ${idx + 1}`}
                          onClick={() => setHeroIndex(idx)}
                          className={`h-2 rounded-full transition-all duration-200 ${
                            idx === heroIndex
                              ? 'w-6 bg-[#111111]'
                              : 'w-2 bg-[#E5E5E5] hover:bg-[#666666]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-[12px] border border-[#E5E5E5] bg-white p-6 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#666666]">
                  Amr Shop
                </p>
                <p className="mt-2 text-base font-medium text-[#111111]">
                  Catalog launching soon
                </p>
                <Link
                  href="/products"
                  className="mt-4 text-sm font-medium text-[#111111] underline"
                >
                  Explore Catalog
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {error && <Alert type="error">{error}</Alert>}

      {/* Shop by Category */}
      <section id="categories" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#666666]">
              Browse
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#111111] md:text-2xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-[#666666] hover:text-[#111111] hover:underline"
          >
            All categories
          </Link>
        </div>

        {loading ? (
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 w-44 shrink-0 animate-pulse rounded-[12px] bg-[#F0F0F0]"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            title="No categories yet"
            description="Categories will appear here once added by an admin."
          />
        ) : (
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible md:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/products?category=${cat._id}`}
                className="group flex w-44 shrink-0 snap-start items-center gap-3 rounded-[12px] border border-[#E5E5E5] bg-white p-3 transition-colors duration-150 hover:border-[#111111] sm:w-auto sm:p-4"
              >
                <CategoryVisual
                  category={cat}
                  size="lg"
                  className="transition-transform duration-200 group-hover:scale-105"
                />
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[#111111]">
                    {cat.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#666666]">Explore &rarr;</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#666666]">
              Just Added
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#111111] md:text-2xl">
              New Arrivals
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {newArrivals.length > 4 && (
              <div className="hidden items-center gap-1.5 md:flex">
                <button
                  type="button"
                  aria-label="Previous new arrivals"
                  disabled={arrivalOffset === 0}
                  onClick={() => setArrivalOffset((o) => Math.max(0, o - 1))}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-white text-[#111111] transition-colors hover:bg-[#F7F7F7] disabled:opacity-40"
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  aria-label="Next new arrivals"
                  disabled={arrivalOffset >= maxArrivalOffset}
                  onClick={() =>
                    setArrivalOffset((o) => Math.min(maxArrivalOffset, o + 1))
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-white text-[#111111] transition-colors hover:bg-[#F7F7F7] disabled:opacity-40"
                >
                  <ChevronRightIcon />
                </button>
              </div>
            )}
            <Link
              href="/products"
              className="text-sm font-medium text-[#111111] underline"
            >
              View All
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingGrid count={4} />
        ) : newArrivals.length === 0 ? (
          <EmptyState
            title="No new arrivals yet"
            description="Latest active products will appear here once added."
          />
        ) : (
          <>
            {/* Mobile Swipeable Carousel */}
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:hidden">
              {newArrivals.map((product) => (
                <div key={product._id} className="w-[66%] shrink-0 snap-start">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>

            {/* Desktop 4-Column Window */}
            <div className="hidden grid-cols-4 gap-5 md:grid">
              {visibleDesktopArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Explore the Collection (hidden if no active category has product imagery) */}
      {!loading && exploreMatch && (
        <section className="overflow-hidden rounded-[14px] border border-[#E5E5E5] bg-[#F7F7F7]">
          <div className="grid grid-cols-1 items-center gap-6 p-5 sm:p-8 md:grid-cols-12 md:gap-10 md:p-10">
            <div className="aspect-[4/3] overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-white p-6 md:col-span-6">
              <img
                src={exploreMatch.product.image}
                alt={exploreMatch.category.name}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="space-y-4 md:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#666666]">
                Explore the Collection
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-[#111111] md:text-3xl">
                {exploreMatch.category.name}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#666666] sm:text-base">
                {exploreMatch.category.description ||
                  `Browse available pieces in ${exploreMatch.category.name}.`}
              </p>
              <div className="pt-1">
                <Link
                  href={`/products?category=${exploreMatch.category._id}`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-black/85"
                >
                  Explore Collection
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* On Sale (hidden when no active discounted products exist) */}
      {!loading && saleProducts.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#666666]">
                Limited Offers
              </p>
              <h2 className="mt-1 text-xl font-semibold text-[#111111] md:text-2xl">
                On Sale
              </h2>
            </div>
            <Link
              href="/products?onSale=true"
              className="text-sm font-medium text-[#111111] underline"
            >
              View All Sale Products
            </Link>
          </div>

          {/* Mobile Swipeable Sale Cards */}
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:hidden">
            {saleProducts.map((product) => (
              <div key={product._id} className="w-[66%] shrink-0 snap-start">
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {/* Desktop Sale Grid */}
          <div className="hidden grid-cols-4 gap-5 md:grid">
            {saleProducts.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#666666]">
              Catalog
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#111111] md:text-2xl">
              Featured Products
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-[#111111] underline"
          >
            View All Products
          </Link>
        </div>

        {loading ? (
          <LoadingGrid count={4} />
        ) : featuredProducts.length === 0 ? (
          <EmptyState
            title="No products available"
            description="Products will appear here once added to the catalog."
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Why Shop with Amr Shop */}
      <section className="border-t border-[#E5E5E5] pt-10 md:pt-12">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#666666]">
            Store Experience
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#111111] md:text-2xl">
            Why Shop with Amr Shop
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-[12px] border border-[#E5E5E5] bg-white p-5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] text-[#111111]">
              <ShieldCheckIcon />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-[#111111]">
              Secure Checkout
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#666666]">
              Totals are calculated on the backend and confirmed through
              verified Stripe Test Mode sessions.
            </p>
          </div>

          <div className="rounded-[12px] border border-[#E5E5E5] bg-white p-5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] text-[#111111]">
              <PackageIcon />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-[#111111]">
              Order Tracking
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#666666]">
              Check order history, itemized receipts, payment status, and
              cancel eligible unpaid orders anytime.
            </p>
          </div>

          <div className="rounded-[12px] border border-[#E5E5E5] bg-white p-5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] text-[#111111]">
              <UserCheckIcon />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-[#111111]">
              Account Access
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#666666]">
              Keep your cart synced in MongoDB across sessions and manage your
              account profile in one place.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
