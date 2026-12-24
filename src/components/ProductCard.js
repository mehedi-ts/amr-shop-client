import Link from 'next/link';

export default function ProductCard({ product }) {
  const categoryName =
    typeof product.category === 'object' && product.category?.name
      ? product.category.name
      : 'Uncategorized';

  const formattedPrice = Number(product.price || 0).toFixed(2);
  const inStock = Number(product.stock) > 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {categoryName}
        </span>

        <h3 className="mt-1 truncate text-base font-semibold text-gray-900">
          {product.name}
        </h3>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-gray-900">
            ${formattedPrice}
          </span>
          <span
            className={`text-xs font-medium ${
              inStock ? 'text-green-700' : 'text-red-600'
            }`}
          >
            {inStock ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-4 block w-full rounded-md border border-gray-900 px-3 py-2 text-center text-sm font-medium text-gray-900 hover:bg-gray-900 hover:text-white"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}

