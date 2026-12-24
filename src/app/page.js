'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { getProducts } from '@/services/product.service';
import { getCategories } from '@/services/category.service';

export default function HomePage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadHomeData = async () => {
      setLoading(true);
      setError('');
      try {
        const [productsData, categoriesData] = await Promise.all([
          getProducts({ page: 1, limit: 4 }),
          getCategories({ page: 1, limit: 8 }),
        ]);

        if (isMounted) {
          setProducts(productsData?.items || []);
          setCategories(categoriesData?.items || []);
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

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/products');
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="rounded-lg border border-gray-200 bg-white p-6 sm:p-10">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Everyday essentials, delivered simply.
          </h1>
          <p className="mt-3 text-base text-gray-600">
            Browse quality products across curated categories with straightforward
            pricing and fast checkout.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products by name..."
              aria-label="Search products"
              className="flex-1 rounded-md border border-gray-300 px-4 py-2.5 text-sm focus:border-gray-900 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
            >
              Search
            </button>
            <Link
              href="/products"
              className="rounded-md border border-gray-300 bg-white px-5 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Browse All
            </Link>
          </form>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Categories Section */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Shop by Category</h2>
          <Link
            href="/products"
            className="text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            View all products &rarr;
          </Link>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-gray-500">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="mt-4 rounded-md border border-gray-200 bg-white p-4 text-sm text-gray-500">
            No categories available right now.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/products?category=${cat._id}`}
                className="rounded-lg border border-gray-200 bg-white p-4 hover:border-gray-900"
              >
                <h3 className="font-semibold text-gray-900">{cat.name}</h3>
                {cat.description && (
                  <p className="mt-1 truncate text-xs text-gray-500">
                    {cat.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products Section */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Featured Products</h2>
          <Link
            href="/products"
            className="text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            See all &rarr;
          </Link>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-gray-500">Loading products...</p>
        ) : products.length === 0 ? (
          <div className="mt-4 rounded-lg border border-gray-200 bg-white p-8 text-center">
            <p className="text-sm text-gray-600">
              No products are available yet. Please check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
