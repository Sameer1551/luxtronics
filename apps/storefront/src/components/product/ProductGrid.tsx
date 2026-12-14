import type { Product } from "../../types/product";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: Product[];
  columns?: 3 | 4 | 5 | 6;
}

export function ProductGrid({ products, columns = 6 }: ProductGridProps) {
  const gridCols =
    columns === 3
      ? "grid-cols-5 lg:grid-cols-4 md:grid-cols-3 mobile:grid-cols-2"
      : columns === 4
      ? "grid-cols-6 lg:grid-cols-4 md:grid-cols-3 mobile:grid-cols-2"
      : columns === 5
      ? "grid-cols-6 2xl:grid-cols-6 xl:grid-cols-5 lg:grid-cols-4 md:grid-cols-3 mobile:grid-cols-2"
      : "grid-cols-6 2xl:grid-cols-7 xl:grid-cols-6 lg:grid-cols-4 md:grid-cols-3 mobile:grid-cols-2";

  return (
    <div className={`grid gap-2 ${gridCols}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
