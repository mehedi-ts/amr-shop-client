'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import CategoryVisual from '@/components/ui/CategoryVisual';
import { Alert, LoadingGrid } from '@/components/ui/Feedback';
import { CloseIcon, SearchIcon, ShoppingBagIcon } from '@/components/ui/Icons';
import { useToast } from '@/context/ToastContext';
import { getProducts } from '@/services/product.service';
import { getCategories } from '@/services/category.service';

const PAGE_LIMIT = 12;

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  // URL is the single source of truth for active filters & pagination
  const searchParamsKey = searchParams.toString();
  const urlSearch = searchParams.get('search') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlOnSale = searchParams.get('onSale') === 'true';
  const urlMinPrice = searchParams.get('minPrice') || '';
  const urlMaxPrice = searchParams.get('maxPrice') || '';
  const rawPage = Number(searchParams.get('page') || '1');
  const urlPage = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  // Draft input overrides keyed by current URL query string so back/forward & clear always reset inputs cleanly
  const [draftState, setDraftState] = useState({
    key: searchParamsKey,
    search: urlSearch,
    minPrice: urlMinPrice,
    maxPrice: urlMaxPrice,
  });

  const search =
    draftState.key === searchParamsKey ? draftState.search : urlSearch;
  const minPrice =
    draftState.key === searchParamsKey ? draftState.minPrice : urlMinPrice;
  const maxPrice =
    draftState.key === searchParamsKey ? draftState.maxPrice : urlMaxPrice;

  const updateDraft = (patch) => {
    setDraftState((prev) => ({
      key: searchParamsKey,
      search: prev.key === searchParamsKey ? prev.search : urlSearch,
      minPrice: prev.key === searchParamsKey ? prev.minPrice : urlMinPrice,
      maxPrice: prev.key === searchParamsKey ? prev.maxPrice : urlMaxPrice,
      ...patch,
    }));
  };

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');

  const pushUrlParams = useCallback(
    (overrides) => {
      const next = {
        search: urlSearch,
        category: urlCategory,
        onSale: urlOnSale,
        minPrice: urlMinPrice,
        maxPrice: urlMaxPrice,
        page: urlPage,
        ...overrides,
      };

      const params = new URLSearchParams();
      if (next.search && next.search.trim()) {
        params.set('search', next.search.trim());
      }
      if (next.category) {
        params.set('category', next.category);
      }
      if (next.onSale) {
        params.set('onSale', 'true');
      }
      if (next.minPrice !== '' && next.minPrice !== undefined) {
        params.set('minPrice', String(next.minPrice));
      }
      if (next.maxPrice !== '' && next.maxPrice !== undefined) {
        params.set('maxPrice', String(next.maxPrice));
      }
      if (next.page && next.page > 1) {
        params.set('page', String(next.page));
      }

      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [
      urlSearch,
      urlCategory,
      urlOnSale,
      urlMinPrice,
      urlMaxPrice,
      urlPage,
      router,
      pathname,
    ]
  );

  useEffect(() => {
    let isMounted = true;
    const loadCategories = async () => {
      try {
        const data = await getCategories({ limit: 50 });
        if (isMounted) {
          setCategories(data?.items || []);
        }
      } catch {
        // Keep page usable
      }
    };
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileFilterOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFilterOpen]);

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        const data = await getProducts({
          page: urlPage,
          limit: PAGE_LIMIT,
          search: urlSearch,
          category: urlCategory,
          onSale: urlOnSale,
          minPrice: urlMinPrice,
          maxPrice: urlMaxPrice,
        });

        if (isMounted) {
          setProducts(data?.items || []);
          setPagination(
            data?.pagination || {
              page: urlPage,
              limit: PAGE_LIMIT,
              total: 0,
              totalPages: 1,
            }
          );
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load products');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [urlPage, urlSearch, urlCategory, urlOnSale, urlMinPrice, urlMaxPrice]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setFilterError('');

    if (
      minPrice !== '' &&
      (Number.isNaN(Number(minPrice)) || Number(minPrice) < 0)
    ) {
      const msg = 'Minimum price must be 0 or greater.';
      setFilterError(msg);
      toast.error(msg);
      return;
    }

    if (
      maxPrice !== '' &&
      (Number.isNaN(Number(maxPrice)) || Number(maxPrice) < 0)
    ) {
      const msg = 'Maximum price must be 0 or greater.';
      setFilterError(msg);
      toast.error(msg);
      return;
    }

    if (
      minPrice !== '' &&
      maxPrice !== '' &&
      Number(minPrice) > Number(maxPrice)
    ) {
      const msg = 'Minimum price cannot exceed maximum price.';
      setFilterError(msg);
      toast.error(msg);
      return;
    }

    setMobileFilterOpen(false);
    pushUrlParams({
      search: search.trim(),
      minPrice,
      maxPrice,
      page: 1,
    });
  };

  const handleCategoryChip = (catId) => {
    setFilterError('');
    pushUrlParams({
      category: catId,
      page: 1,
    });
  };

  const handleToggleOnSaleChip = () => {
    setFilterError('');
    pushUrlParams({
      onSale: !urlOnSale,
      page: 1,
    });
  };

  const handleResetFilters = () => {
    setFilterError('');
    setMobileFilterOpen(false);
    router.push(pathname, { scroll: false });
  };

  const selectedCategoryObj = categories.find((c) => c._id === urlCategory);

  const activeFilterPills = [];
  if (urlCategory) {
    activeFilterPills.push({
      key: 'category',
      label: `Category: ${selectedCategoryObj?.name || 'Selected'}`,
      onClear: () => pushUrlParams({ category: '', page: 1 }),
    });
  }
  if (urlOnSale) {
    activeFilterPills.push({
      key: 'onSale',
      label: 'On Sale',
      onClear: () => pushUrlParams({ onSale: false, page: 1 }),
    });
  }
  if (urlSearch) {
    activeFilterPills.push({
      key: 'search',
      label: `Search: "${urlSearch}"`,
      onClear: () => pushUrlParams({ search: '', page: 1 }),
    });
  }
  if (urlMinPrice !== '') {
    activeFilterPills.push({
      key: 'minPrice',
      label: `Min: $${urlMinPrice}`,
      onClear: () => pushUrlParams({ minPrice: '', page: 1 }),
    });
  }
  if (urlMaxPrice !== '') {
    activeFilterPills.push({
      key: 'maxPrice',
      label: `Max: $${urlMaxPrice}`,
      onClear: () => pushUrlParams({ maxPrice: '', page: 1 }),
    });
  }

  const activeFilterCount = activeFilterPills.length;

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[34px]">
            Products
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            {pagination.total} item{pagination.total === 1 ? '' : 's'} available
          </p>
        </div>

        {/* Mobile Filter Bottom Sheet Trigger */}
        <button
          type="button"
          onClick={() => setMobileFilterOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] md:hidden"
        >
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#111111] px-1.5 text-[11px] font-semibold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Category & Sale Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={handleToggleOnSaleChip}
          aria-pressed={urlOnSale}
          className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
            urlOnSale
              ? 'border-[#111111] bg-[#111111] text-white'
              : 'border-[#E5E5E5] bg-white text-[#111111] hover:bg-[#F7F7F7]'
          }`}
        >
          On Sale
        </button>
        {categories.length > 0 && (
          <>
            <button
              type="button"
              onClick={() => handleCategoryChip('')}
              aria-pressed={urlCategory === ''}
              className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                urlCategory === ''
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#111111] hover:bg-[#F7F7F7]'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => handleCategoryChip(cat._id)}
                aria-pressed={urlCategory === cat._id}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                  urlCategory === cat._id
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E5E5] bg-white text-[#111111] hover:bg-[#F7F7F7]'
                }`}
              >
                <CategoryVisual category={cat} size="xs" />
                <span>{cat.name}</span>
              </button>
            ))}
          </>
        )}
      </div>

      {/* Active Filter Summary & Clear Controls */}
      {activeFilterPills.length > 0 && (
        <div
          aria-label="Active filters"
          className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5"
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-[#666666]">
            Active:
          </span>
          {activeFilterPills.map((pill) => (
            <button
              key={pill.key}
              type="button"
              onClick={pill.onClear}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
            >
              <span>{pill.label}</span>
              <CloseIcon className="h-3 w-3 text-[#666666]" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleResetFilters}
            className="ml-auto text-xs font-medium text-[#111111] underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Desktop Inline Filters */}
      <form
        onSubmit={handleApplyFilters}
        className="hidden rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] p-4 md:block"
      >
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-5">
            <label
              htmlFor="search-desktop"
              className="block text-xs font-medium text-[#666666]"
            >
              Search
            </label>
            <div className="relative mt-1">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
              <input
                id="search-desktop"
                type="search"
                value={search}
                onChange={(e) => updateDraft({ search: e.target.value })}
                placeholder="Search by product name..."
                className="h-10 w-full rounded-[10px] border border-[#E5E5E5] bg-white pl-9 pr-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <div className="col-span-2">
            <label
              htmlFor="minPrice-desktop"
              className="block text-xs font-medium text-[#666666]"
            >
              Min Price ($)
            </label>
            <input
              id="minPrice-desktop"
              type="number"
              min="0"
              step="0.01"
              value={minPrice}
              onChange={(e) => updateDraft({ minPrice: e.target.value })}
              placeholder="0"
              className="mt-1 h-10 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="col-span-2">
            <label
              htmlFor="maxPrice-desktop"
              className="block text-xs font-medium text-[#666666]"
            >
              Max Price ($)
            </label>
            <input
              id="maxPrice-desktop"
              type="number"
              min="0"
              step="0.01"
              value={maxPrice}
              onChange={(e) => updateDraft({ maxPrice: e.target.value })}
              placeholder="Any"
              className="mt-1 h-10 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="col-span-3 flex items-end gap-2">
            <button
              type="submit"
              className="h-10 flex-1 rounded-[10px] bg-[#111111] px-4 text-sm font-medium text-white transition-colors hover:bg-black/85"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="h-10 rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F0F0F0]"
            >
              Reset
            </button>
          </div>
        </div>

        {filterError && (
          <p role="alert" className="mt-2.5 text-sm text-red-700">
            {filterError}
          </p>
        )}
      </form>

      {/* Product Grid */}
      {loading ? (
        <LoadingGrid count={8} />
      ) : error ? (
        <Alert type="error">{error}</Alert>
      ) : products.length === 0 ? (
        <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-[14px] border border-[#E5E5E5] bg-white px-6 py-12 text-center sm:px-10 sm:py-16">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E5E5E5] bg-[#F7F7F7] text-[#111111]">
            <ShoppingBagIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-lg font-semibold tracking-tight text-[#111111] sm:text-xl">
            No products found
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#666666]">
            Try another search or clear your filters to explore more products.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-[#111111] px-6 text-sm font-medium text-white transition-colors hover:bg-black/85"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] pt-4">
              <p className="text-sm text-[#666666]">
                Page <strong className="text-[#111111]">{pagination.page}</strong>{' '}
                of{' '}
                <strong className="text-[#111111]">
                  {pagination.totalPages}
                </strong>
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    pushUrlParams({ page: Math.max(1, pagination.page - 1) })
                  }
                  className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] hover:bg-[#F7F7F7] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    pushUrlParams({
                      page: Math.min(
                        pagination.totalPages,
                        pagination.page + 1
                      ),
                    })
                  }
                  className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] hover:bg-[#F7F7F7] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          className="fixed inset-0 z-50 flex items-end bg-black/50 md:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFilterOpen(false);
          }}
        >
          <div className="w-full rounded-t-[16px] border-t border-[#E5E5E5] bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h2 className="text-base font-semibold text-[#111111]">
                Filter Products
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-[#666666]"
              >
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={handleApplyFilters} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="search-mobile"
                  className="block text-xs font-medium text-[#111111]"
                >
                  Search
                </label>
                <input
                  id="search-mobile"
                  type="search"
                  value={search}
                  onChange={(e) => updateDraft({ search: e.target.value })}
                  placeholder="Product name..."
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="minPrice-mobile"
                    className="block text-xs font-medium text-[#111111]"
                  >
                    Min Price ($)
                  </label>
                  <input
                    id="minPrice-mobile"
                    type="number"
                    min="0"
                    step="0.01"
                    value={minPrice}
                    onChange={(e) => updateDraft({ minPrice: e.target.value })}
                    placeholder="0"
                    className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="maxPrice-mobile"
                    className="block text-xs font-medium text-[#111111]"
                  >
                    Max Price ($)
                  </label>
                  <input
                    id="maxPrice-mobile"
                    type="number"
                    min="0"
                    step="0.01"
                    value={maxPrice}
                    onChange={(e) => updateDraft({ maxPrice: e.target.value })}
                    placeholder="Any"
                    className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] px-3 text-sm"
                  />
                </div>
              </div>

              {filterError && (
                <p role="alert" className="text-sm text-red-700">
                  {filterError}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[44px] flex-1 rounded-[10px] border border-[#E5E5E5] bg-white text-sm font-medium text-[#111111]"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] flex-1 rounded-[10px] bg-[#111111] text-sm font-medium text-white"
                >
                  Apply Filters
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<LoadingGrid count={8} />}>
      <ProductsContent />
    </Suspense>
  );
}
