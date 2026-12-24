import Link from 'next/link';

export default function ProductCard({ product }) {
  const categoryName =
    typeof product.category === 'object' && product.category?.name
      ? product.category.name
      : 'Collection';

  const formattedPrice = Number(product.price || 0).toFixed(2);
  const inStock = Number(product.stock) > 0;

  return (
    <Link
      href={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-white transition-colors duration-200 hover:border-[#111111] focus-visible:outline-2 focus-visible:outline-[#111111]"
    >
      <div className="aspect-[4/5] w-full overflow-hidden bg-[#F7F7F7] p-3">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <div>
          <p className="truncate text-[11px] font-medium uppercase tracking-wider text-[#666666]">
            {categoryName}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-[#111111] sm:text-[15px]">
            {product.name}
          </h3>
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-[#E5E5E5] pt-2.5">
          <span className="text-sm font-semibold text-[#111111] sm:text-base">
            ${formattedPrice}
          </span>
          <span
            className={`text-[11px] font-medium ${
              inStock ? 'text-[#666666]' : 'text-red-700'
            }`}
          >
            {inStock ? 'In stock' : 'Sold out'}
          </span>
        </div>
      </div>
    </Link>
  );
}
