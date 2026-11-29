import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import { queryProducts } from "@/lib/products";
import type { ProductSortOption } from "@/types/product";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductCard } from "@/components/ui/ProductCard";
import { CatalogueFilters } from "@/components/catalogue/CatalogueFilters";

interface ShopSearchParams {
  category?: string;
  q?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  featured?: string;
  newArrival?: string;
  page?: string;
}

const PAGE_SIZE = 12;

function buildPageHref(
  params: ShopSearchParams,
  targetPage: number
): string {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.q) sp.set("q", params.q);
  if (params.sort) sp.set("sort", params.sort);
  if (params.minPrice) sp.set("minPrice", params.minPrice);
  if (params.maxPrice) sp.set("maxPrice", params.maxPrice);
  if (params.featured) sp.set("featured", params.featured);
  if (params.newArrival) sp.set("newArrival", params.newArrival);
  if (targetPage > 0) sp.set("page", String(targetPage));
  const qs = sp.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

async function ShopCatalogueContent({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>;
}) {
  const sp = await searchParams;
  const page = Math.max(0, Number.parseInt(sp.page ?? "0", 10) || 0);
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;
  const sort = (sp.sort as ProductSortOption) || "featured";
  const featured = sp.featured === "true";
  const newArrival = sp.newArrival === "true";

  const result = queryProducts({
    page,
    size: PAGE_SIZE,
    category: sp.category,
    q: sp.q,
    minPrice,
    maxPrice,
    sort,
    featured,
    newArrival,
  });

  const startItem = result.totalElements === 0 ? 0 : result.page * PAGE_SIZE + 1;
  const endItem = Math.min(result.totalElements, (result.page + 1) * PAGE_SIZE);

  return (
    <div className="lux-container space-y-8">
      <div className="space-y-2 border-b border-border-subtle pb-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
          The Electronics Edit · Catalogue
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink-primary">
          {sp.category
            ? sp.category
            : sort === "popular"
              ? "Best Selling Electronics"
              : "All Curated Hardware"}
        </h1>
        <p className="text-sm text-ink-secondary max-w-2xl">
          Browse our 20-product demonstration catalogue across rugged
          smartphones, studio audio, wearables, and charging hardware.
        </p>
      </div>

      <CatalogueFilters
        currentCategory={sp.category ?? "All"}
        currentQuery={sp.q ?? ""}
        currentSort={sort}
        currentMinPrice={minPrice}
        currentMaxPrice={maxPrice}
        currentFeatured={featured}
        currentNewArrival={newArrival}
        totalElements={result.totalElements}
      />

      {result.content.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-bg-charcoal px-6 py-16 text-center space-y-4">
          <PackageSearch
            size={36}
            strokeWidth={ICON_DEFAULTS.strokeWidth}
            className="mx-auto text-accent-gold"
            aria-hidden="true"
          />
          <h2 className="font-display text-2xl font-medium text-ink-primary">
            No matching products found
          </h2>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Try adjusting your search keywords, price range, or category filter.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center rounded-lg border border-accent-gold bg-accent-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary hover:bg-accent-gold-hover transition-colors"
          >
            Reset All Filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 min-[1600px]:grid-cols-5 min-[1920px]:grid-cols-6 gap-5 xl:gap-6">
            {result.content.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant="featured"
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border-subtle pt-6">
            <p className="text-xs text-ink-muted">
              Showing <span className="text-ink-primary font-mono">{startItem}–{endItem}</span> of{" "}
              <span className="text-ink-primary font-mono">{result.totalElements}</span> products
            </p>

            <nav aria-label="Catalogue pagination" className="flex items-center gap-2">
              <Link
                href={buildPageHref(sp, Math.max(0, result.page - 1))}
                aria-disabled={result.page === 0}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs transition-colors ${
                  result.page === 0
                    ? "pointer-events-none border-border-subtle text-ink-muted opacity-50"
                    : "border-border-strong bg-bg-charcoal text-ink-primary hover:border-accent-gold-border hover:text-accent-gold"
                }`}
              >
                <ChevronLeft size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Previous</span>
              </Link>

              {Array.from({ length: result.totalPages }).map((_, idx) => (
                <Link
                  key={idx}
                  href={buildPageHref(sp, idx)}
                  aria-current={idx === result.page ? "page" : undefined}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-xs transition-colors ${
                    idx === result.page
                      ? "border-accent-gold bg-accent-gold text-bg-primary font-semibold"
                      : "border-border-strong bg-bg-charcoal text-ink-secondary hover:border-accent-gold-border hover:text-ink-primary"
                  }`}
                >
                  {idx + 1}
                </Link>
              ))}

              <Link
                href={buildPageHref(sp, Math.min(result.totalPages - 1, result.page + 1))}
                aria-disabled={result.page >= result.totalPages - 1}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs transition-colors ${
                  result.page >= result.totalPages - 1
                    ? "pointer-events-none border-border-subtle text-ink-muted opacity-50"
                    : "border-border-strong bg-bg-charcoal text-ink-primary hover:border-accent-gold-border hover:text-accent-gold"
                }`}
              >
                <span>Next</span>
                <ChevronRight size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              </Link>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>;
}) {
  return (
    <main id="main-content" className="flex-1 bg-bg-primary py-12 lg:py-16">
      <Suspense
        fallback={
          <div className="lux-container space-y-6">
            <div className="h-24 rounded-2xl bg-bg-charcoal animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 min-[1600px]:grid-cols-5 min-[1920px]:grid-cols-6 gap-5 xl:gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[3/4] rounded-xl border border-border-subtle bg-bg-charcoal animate-pulse"
                />
              ))}
            </div>
          </div>
        }
      >
        <ShopCatalogueContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
