"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/data/demoProducts";
import { ICON_DEFAULTS } from "@/lib/tokens";

interface CatalogueFiltersProps {
  currentCategory: string;
  currentQuery: string;
  currentSort: string;
  currentMinPrice?: number;
  currentMaxPrice?: number;
  currentFeatured: boolean;
  currentNewArrival: boolean;
  totalElements: number;
}

const PRICE_RANGES = [
  { label: "All Prices", min: "", max: "" },
  { label: "Under ₹2,000", min: "", max: "2000" },
  { label: "₹2,000 – ₹10,000", min: "2000", max: "10000" },
  { label: "₹10,000 – ₹30,000", min: "10000", max: "30000" },
  { label: "₹30,000+", min: "30000", max: "" },
] as const;

export function CatalogueFilters({
  currentCategory,
  currentQuery,
  currentSort,
  currentMinPrice,
  currentMaxPrice,
  currentFeatured,
  currentNewArrival,
  totalElements,
}: CatalogueFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchInput, setSearchInput] = useState(currentQuery);

  const navigateWithParams = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    if (currentCategory && currentCategory !== "All") {
      params.set("category", currentCategory);
    }
    if (currentQuery) params.set("q", currentQuery);
    if (currentSort && currentSort !== "featured") params.set("sort", currentSort);
    if (currentMinPrice !== undefined) params.set("minPrice", String(currentMinPrice));
    if (currentMaxPrice !== undefined) params.set("maxPrice", String(currentMaxPrice));
    if (currentFeatured) params.set("featured", "true");
    if (currentNewArrival) params.set("newArrival", "true");

    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page");

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/shop?${qs}` : "/shop");
    });
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigateWithParams({ q: searchInput.trim() || undefined });
  };

  const activePriceKey = `${currentMinPrice ?? ""}-${currentMaxPrice ?? ""}`;
  const hasActiveFilters =
    Boolean(currentCategory && currentCategory !== "All") ||
    Boolean(currentQuery) ||
    currentMinPrice !== undefined ||
    currentMaxPrice !== undefined ||
    currentFeatured ||
    currentNewArrival ||
    (currentSort && currentSort !== "featured");

  return (
    <div className="space-y-5 rounded-2xl border border-border-subtle bg-bg-charcoal p-5">
      {/* Top Row: Search, Sort, Quick Toggles */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search
            size={16}
            strokeWidth={ICON_DEFAULTS.strokeWidth}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <label htmlFor="catalogue-search" className="sr-only">
            Search products
          </label>
          <input
            id="catalogue-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search rugged phones, audio, wearables..."
            className="h-10 w-full rounded-lg border border-border-strong bg-bg-primary pl-10 pr-20 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-gold focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-bg-elevated px-3 py-1 text-xs font-medium text-accent-gold hover:bg-bg-surface-hover"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              navigateWithParams({
                featured: currentFeatured ? undefined : "true",
              })
            }
            aria-pressed={currentFeatured}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              currentFeatured
                ? "border-accent-gold bg-accent-gold-muted text-accent-gold"
                : "border-border-strong bg-bg-primary text-ink-secondary hover:text-ink-primary"
            }`}
          >
            Featured Only
          </button>

          <button
            type="button"
            onClick={() =>
              navigateWithParams({
                newArrival: currentNewArrival ? undefined : "true",
              })
            }
            aria-pressed={currentNewArrival}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              currentNewArrival
                ? "border-accent-gold bg-accent-gold-muted text-accent-gold"
                : "border-border-strong bg-bg-primary text-ink-secondary hover:text-ink-primary"
            }`}
          >
            New Arrivals (Demo)
          </button>

          <div className="flex items-center gap-2">
            <SlidersHorizontal
              size={14}
              strokeWidth={ICON_DEFAULTS.strokeWidth}
              className="text-ink-muted"
              aria-hidden="true"
            />
            <label htmlFor="catalogue-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalogue-sort"
              value={currentSort}
              onChange={(e) => navigateWithParams({ sort: e.target.value })}
              className="h-9 rounded-lg border border-border-strong bg-bg-primary px-3 text-xs text-ink-primary focus:border-accent-gold focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="popular">Sort: Popularity (Demo)</option>
              <option value="price,asc">Price: Low to High</option>
              <option value="price,desc">Price: High to Low</option>
              <option value="name,asc">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category & Price Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-border-subtle pt-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filter">
          <button
            type="button"
            onClick={() => navigateWithParams({ category: undefined })}
            className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
              !currentCategory || currentCategory === "All"
                ? "border-accent-gold bg-accent-gold text-bg-primary font-semibold"
                : "border-border-strong bg-bg-primary text-ink-secondary hover:border-accent-gold-border hover:text-ink-primary"
            }`}
          >
            All Categories
          </button>

          {PRODUCT_CATEGORIES.map((cat) => {
            const active = currentCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => navigateWithParams({ category: cat })}
                className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  active
                    ? "border-accent-gold bg-accent-gold text-bg-primary font-semibold"
                    : "border-border-strong bg-bg-primary text-ink-secondary hover:border-accent-gold-border hover:text-ink-primary"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="price-range" className="sr-only">
            Price range
          </label>
          <select
            id="price-range"
            value={activePriceKey}
            onChange={(e) => {
              const [min, max] = e.target.value.split("-");
              navigateWithParams({
                minPrice: min || undefined,
                maxPrice: max || undefined,
              });
            }}
            className="h-9 rounded-lg border border-border-strong bg-bg-primary px-3 text-xs text-ink-primary focus:border-accent-gold focus:outline-none"
          >
            {PRICE_RANGES.map((range) => (
              <option key={range.label} value={`${range.min}-${range.max}`}>
                {range.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                startTransition(() => router.push("/shop"));
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong px-3 py-2 text-xs text-ink-secondary hover:border-accent-gold-border hover:text-accent-gold transition-colors"
            >
              <X size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between text-xs text-ink-muted">
        <span>
          {isPending ? "Updating catalogue..." : `${totalElements} demonstration product${totalElements === 1 ? "" : "s"} found`}
        </span>
        <span className="font-mono text-[11px]">Demo Catalogue · INR</span>
      </div>
    </div>
  );
}

