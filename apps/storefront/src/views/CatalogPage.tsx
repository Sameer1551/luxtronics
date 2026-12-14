import { useCallback, useEffect, useState } from "react";
import {
  FeatherArrowUpDown,
  FeatherSlidersHorizontal,
  FeatherX,
} from "../components/icons";
import {
  ProductFilters,
  type FilterState,
} from "../components/product/ProductFilters";
import { ProductGrid } from "../components/product/ProductGrid";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { ProductGridSkeleton } from "../components/ui/Skeleton";
import { useSearchParams } from "../router/Router";
import { productRepository } from "../services/productRepository";
import type {
  CategoryInfo,
  CategorySlug,
  PaginatedResult,
  Product,
  ProductQueryParams,
  ProductSortOption,
} from "../types/product";

interface CatalogPageProps {
  categorySlug?: CategorySlug;
}

export function CatalogPage({ categorySlug }: CatalogPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [result, setResult] = useState<PaginatedResult<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const query = searchParams.get("q") ?? "";
  const urlBrand = searchParams.get("brand");
  const urlTag = searchParams.get("tag") as ProductQueryParams["tag"] | null;
  const sort = (searchParams.get("sort") as ProductSortOption) ?? "featured";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const effectiveCategory: CategorySlug =
    categorySlug ??
    ((searchParams.get("category") as CategorySlug | null) ?? "all");

  const [filters, setFilters] = useState<FilterState>({
    category: effectiveCategory,
    brands: urlBrand ? [urlBrand] : [],
    inStockOnly: false,
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      category: effectiveCategory,
      brands: urlBrand ? [urlBrand] : prev.brands,
    }));
  }, [effectiveCategory, urlBrand]);

  useEffect(() => {
    productRepository.getCategories().then(setCategories).catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productRepository.queryProducts({
        query: query || undefined,
        category: filters.category,
        brands: filters.brands,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        minRating: filters.minRating,
        inStockOnly: filters.inStockOnly,
        sort,
        tag: urlTag ?? undefined,
        page,
        pageSize: 12,
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load product catalog."
      );
    } finally {
      setLoading(false);
    }
  }, [filters, page, query, sort, urlTag]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const activeCategoryInfo = categories.find(
    (c) => c.slug === filters.category
  );

  const pageTitle = query
    ? `Search results for "${query}"`
    : urlTag === "deals"
    ? "Today's Deals"
    : activeCategoryInfo?.name ?? "All Products";

  const handleFilterChange = (next: FilterState) => {
    setFilters(next);
    setSearchParams({ page: "1", brand: undefined });
  };

  const handleResetFilters = () => {
    setFilters({
      category: effectiveCategory,
      brands: [],
      minPrice: undefined,
      maxPrice: undefined,
      minRating: undefined,
      inStockOnly: false,
    });
    setSearchParams({ page: "1", brand: undefined });
  };

  return (
    <div className="flex w-full flex-col gap-3 px-4 py-4 mobile:px-3">
      {/* Header Banner */}
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-neutral-border bg-white p-4 mobile:p-3.5">
        <div>
          <h1 className="font-['Bricolage_Grotesque'] text-[30px] font-[800] tracking-tight mobile:text-[24px]">
            {pageTitle}
          </h1>
          <p className="mt-1 text-body text-subtext-color">
            {activeCategoryInfo?.description ??
              "Server-ready paginated catalog engineered for high-volume electronics discovery."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="hidden cursor-pointer items-center gap-2 rounded-xl border border-neutral-border bg-neutral-50 px-4 py-2.5 text-caption-bold mobile:inline-flex"
          >
            <FeatherSlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-neutral-border bg-neutral-50 px-3 py-2">
            <FeatherArrowUpDown className="h-4 w-4 text-subtext-color" />
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) =>
                setSearchParams({ sort: e.target.value, page: "1" })
              }
              className="cursor-pointer bg-transparent text-caption-bold font-caption-bold text-default-font focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount_desc">Biggest Discount</option>
              <option value="rating_desc">Top Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content: Sidebar + Grid */}
      <div className="grid grid-cols-12 items-start gap-3">
        <div className="col-span-2 sticky top-4 xl:col-span-2 lg:col-span-3 mobile:hidden">
          <ProductFilters
            filters={filters}
            facets={result?.facets}
            showCategoryFilter={!categorySlug || categorySlug === "all"}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
          />
        </div>

        <div className="col-span-10 xl:col-span-10 lg:col-span-9 mobile:col-span-12">
          {result && !loading && (
            <div className="mb-4 flex items-center justify-between text-caption text-subtext-color">
              <span>
                Showing {result.items.length} of {result.total} products (Page{" "}
                {result.page} of {result.totalPages})
              </span>
            </div>
          )}

          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchProducts} />
          ) : !result || result.items.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try adjusting your price range, brand selection, or search keywords."
              actionLabel="Reset filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <ProductGrid products={result.items} columns={5} />

              {/* Pagination */}
              {result.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={result.page <= 1}
                    onClick={() =>
                      setSearchParams({ page: String(result.page - 1) })
                    }
                    className="cursor-pointer rounded-xl border border-neutral-border bg-white px-4 py-2 text-caption-bold disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: result.totalPages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSearchParams({ page: String(p) })}
                        className={`h-9 w-9 cursor-pointer rounded-xl text-caption-bold ${
                          p === result.page
                            ? "bg-neutral-900 text-white"
                            : "border border-neutral-border bg-white hover:bg-neutral-100"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={result.page >= result.totalPages}
                    onClick={() =>
                      setSearchParams({ page: String(result.page + 1) })
                    }
                    className="cursor-pointer rounded-xl border border-neutral-border bg-white px-4 py-2 text-caption-bold disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-sm flex-col bg-default-background p-4 overflow-y-auto">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-['Bricolage_Grotesque'] text-[18px] font-[800]">
                Filter Products
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-neutral-100"
              >
                <FeatherX className="h-4 w-4" />
              </button>
            </div>
            <ProductFilters
              filters={filters}
              facets={result?.facets}
              showCategoryFilter={!categorySlug || categorySlug === "all"}
              onChange={(next) => {
                handleFilterChange(next);
              }}
              onReset={handleResetFilters}
            />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-4 w-full cursor-pointer rounded-xl bg-neutral-900 py-3 text-body-bold text-white"
            >
              Show {result?.total ?? 0} results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

