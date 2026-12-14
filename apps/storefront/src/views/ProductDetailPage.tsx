import { useEffect, useState } from "react";
import { ProductDetail } from "../components/product/ProductDetail";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { ProductDetailSkeleton } from "../components/ui/Skeleton";
import { productRepository } from "../services/productRepository";
import { useStore } from "../state/StoreContext";
import type { Product } from "../types/product";

interface ProductDetailPageProps {
  slug: string;
}

export function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const { recordProductView, recentlyViewedIds } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [bundleProducts, setBundleProducts] = useState<Product[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [comparableProducts, setComparableProducts] = useState<Product[]>([]);
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<
    Product[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProduct = async () => {
    setLoading(true);
    setError(null);
    try {
      const found = await productRepository.getProductBySlug(slug);
      setProduct(found);
      if (found) {
        recordProductView(found.id);
        const [bundle, related, similar, comparable] = await Promise.all([
          productRepository.getFrequentlyBoughtTogether(found),
          productRepository.getRelatedProducts(found, 6),
          productRepository.getSimilarProducts(found, 6),
          productRepository.getComparableProducts(found, 4),
        ]);
        setBundleProducts(bundle);
        setRelatedProducts(related);
        setSimilarProducts(similar);
        setComparableProducts(comparable);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load product details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProduct();
  }, [slug]);

  useEffect(() => {
    const otherIds = recentlyViewedIds.filter((id) => id !== product?.id);
    if (otherIds.length === 0) {
      setRecentlyViewedProducts([]);
      return;
    }
    productRepository
      .getProductsByIds(otherIds)
      .then(setRecentlyViewedProducts)
      .catch(() => {});
  }, [recentlyViewedIds, product?.id]);

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-12 mobile:px-4">
        <ErrorState message={error} onRetry={loadProduct} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-12 mobile:px-4">
        <EmptyState
          title="Product not found"
          description="We could not locate that product in the Luxtronics catalogue."
          actionLabel="Browse all products"
          actionTo="/category/all"
        />
      </div>
    );
  }

  return (
    <ProductDetail
      product={product}
      bundleProducts={bundleProducts}
      relatedProducts={relatedProducts}
      similarProducts={similarProducts}
      comparableProducts={comparableProducts}
      recentlyViewedProducts={recentlyViewedProducts}
    />
  );
}
