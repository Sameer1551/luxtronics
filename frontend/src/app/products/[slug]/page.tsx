import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ALL_DEMO_PRODUCTS, getDemoProductBySlug } from "@/data/demoProducts";
import {
  getCustomersAlsoViewed,
  getDemoReviewsForProduct,
  getFrequentlyBoughtTogether,
  getProductCompatibility,
  getProductFaqs,
  getSimilarProducts,
} from "@/lib/products";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductDetailWorkspace } from "@/components/product/ProductDetailWorkspace";
import { ProductDetailsSection } from "@/components/product/ProductDetailsSection";
import { FrequentlyBoughtTogether } from "@/components/product/FrequentlyBoughtTogether";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { ProductReviewsSection } from "@/components/product/ProductReviewsSection";
import { RecentlyViewedStrip } from "@/components/product/RecentlyViewedStrip";

export function generateStaticParams() {
  return ALL_DEMO_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getDemoProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const alsoViewed = getCustomersAlsoViewed(product, 8);
  const fbtCompanions = getFrequentlyBoughtTogether(product, 3);
  const youMayAlsoLike = getSimilarProducts(product, 8);
  const compatibility = getProductCompatibility(product);
  const faqs = getProductFaqs(product);
  const { summary: reviewSummary, reviews } = getDemoReviewsForProduct(product);

  return (
    <div className="lux-container space-y-8 lg:space-y-10">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-ink-muted"
      >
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

      {/* 3-Column Amazon-Inspired Workspace: Gallery | Product Info | Sticky Purchase */}
      <ProductDetailWorkspace
        product={product}
        averageRating={reviewSummary.averageRating}
        reviewCount={reviewSummary.totalCount}
      />

      {/* Structured Details: Overview, Features, Specs, Compatibility, Box, Warranty, Shipping, FAQ */}
      <ProductDetailsSection
        product={product}
        compatibility={compatibility}
        faqs={faqs}
      />

      {/* Carousel B: Frequently Bought Together */}
      <FrequentlyBoughtTogether
        currentProduct={product}
        companions={fbtCompanions}
      />

      {/* Carousel A: Customers Also Viewed */}
      <ProductCarousel
        id="also-viewed-heading"
        eyebrow="Discovery · Carousel A"
        title="Customers Also Viewed"
        products={alsoViewed}
      />

      {/* Carousel C: You May Also Like */}
      <ProductCarousel
        id="you-may-like-heading"
        eyebrow="Related Hardware · Carousel C"
        title="You May Also Like"
        products={youMayAlsoLike}
      />

      {/* Customer Reviews & Ratings (Demo Labelled) */}
      <ProductReviewsSection summary={reviewSummary} reviews={reviews} />

      {/* Recently Viewed Products */}
      <RecentlyViewedStrip currentProductId={product.id} />
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main id="main-content" className="flex-1 bg-bg-primary py-6 pb-20 lg:py-9 lg:pb-12">
      <Suspense
        fallback={
          <div className="lux-container space-y-8">
            <div className="h-5 w-64 rounded bg-bg-charcoal animate-pulse" />
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(270px,0.68fr)]">
              <div className="aspect-square rounded-2xl bg-bg-charcoal animate-pulse" />
              <div className="h-96 rounded-2xl bg-bg-charcoal animate-pulse" />
              <div className="h-96 rounded-2xl bg-bg-charcoal animate-pulse" />
            </div>
          </div>
        }
      >
        <ProductDetailContent params={params} />
      </Suspense>
    </main>
  );
}
