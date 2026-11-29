import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ALL_DEMO_PRODUCTS, getDemoProductBySlug } from "@/data/demoProducts";
import { getFrequentlyBoughtTogether, getSimilarProducts } from "@/lib/products";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductShoppingControls } from "@/components/product/ProductShoppingControls";
import { ProductInfoTabs } from "@/components/product/ProductInfoTabs";
import { FrequentlyBoughtTogether } from "@/components/product/FrequentlyBoughtTogether";
import { RecentlyViewedStrip } from "@/components/product/RecentlyViewedStrip";

export function generateStaticParams() {
  return ALL_DEMO_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getDemoProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const similarProducts = getSimilarProducts(product, 4);
  const fbtCompanions = getFrequentlyBoughtTogether(product, 2);

  return (
    <main id="main-content" className="flex-1 bg-bg-primary py-10 lg:py-14">
      <div className="lux-container space-y-12 lg:space-y-16">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <Link href="/" className="hover:text-accent-gold transition-colors">
            Home
          </Link>
          <ChevronRight size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          <Link href="/shop" className="hover:text-accent-gold transition-colors">
            Shop
          </Link>
          <ChevronRight size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-accent-gold transition-colors"
          >
            {product.category}
          </Link>
          <ChevronRight size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          <span className="text-ink-primary truncate max-w-[260px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* Primary Gallery + Shopping Controls */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <ProductGallery images={product.images} productName={product.name} />
          </div>
          <div className="lg:col-span-6">
            <ProductShoppingControls product={product} />
          </div>
        </div>

        {/* 5 Product Information Tabs */}
        <ProductInfoTabs product={product} />

        {/* Frequently Bought Together */}
        <FrequentlyBoughtTogether
          currentProduct={product}
          companions={fbtCompanions}
        />

        {/* Similar Products */}
        <section aria-labelledby="similar-heading" className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
                Related Hardware
              </p>
              <h2
                id="similar-heading"
                className="font-display text-2xl sm:text-3xl font-medium text-ink-primary"
              >
                Similar Products
              </h2>
            </div>
            <Link
              href={`/shop?category=${encodeURIComponent(product.category)}`}
              className="text-xs font-medium uppercase tracking-[0.14em] text-accent-gold hover:text-accent-gold-hover"
            >
              View Category →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {similarProducts.map((item) => (
              <ProductCard key={item.id} product={item} variant="compact" />
            ))}
          </div>
        </section>

        {/* Recently Viewed Products */}
        <RecentlyViewedStrip currentProductId={product.id} />
      </div>
    </main>
  );
}
