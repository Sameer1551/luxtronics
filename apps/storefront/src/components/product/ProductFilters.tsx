import { FeatherStar, FeatherX } from "../icons";
import type { CategorySlug, ProductFacets } from "../../types/product";
import { formatINR } from "../../utils/format";

export interface FilterState {
  category: CategorySlug;
  brands: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly: boolean;
}

interface ProductFiltersProps {
  filters: FilterState;
  facets?: ProductFacets;
  showCategoryFilter?: boolean;
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

const PRICE_PRESETS = [
  { label: "Under ₹1,000", min: undefined, max: 1000 },
  { label: "₹1,000 – ₹10,000", min: 1000, max: 10000 },
  { label: "₹10,000 – ₹35,000", min: 10000, max: 35000 },
  { label: "Over ₹35,000", min: 35000, max: undefined },
];

export function ProductFilters({
  filters,
  facets,
  showCategoryFilter = true,
  onChange,
  onReset,
}: ProductFiltersProps) {
  const toggleBrand = (brand: string) => {
    const exists = filters.brands.includes(brand);
    const nextBrands = exists
      ? filters.brands.filter((b) => b !== brand)
      : [...filters.brands, brand];
    onChange({ ...filters, brands: nextBrands });
  };

  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    (filters.minRating !== undefined && filters.minRating > 0) ||
    filters.inStockOnly;

  return (
    <aside className="flex flex-col gap-6 rounded-3xl border border-neutral-border bg-white p-5">
      <div className="flex items-center justify-between border-b border-neutral-border pb-3">
        <h3 className="font-['Bricolage_Grotesque'] text-[18px] font-[800]">
          Filters
        </h3>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1 text-caption-bold text-brand-600 hover:text-brand-700"
          >
            <FeatherX className="h-3.5 w-3.5" />
            Clear all
          </button>
        )}
      </div>

      {/* Categories */}
      {showCategoryFilter && facets?.categories && (
        <div>
          <h4 className="mb-2.5 text-caption-bold font-caption-bold uppercase tracking-wider text-subtext-color">
            Category
          </h4>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => onChange({ ...filters, category: "all" })}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-body transition-colors ${
                filters.category === "all"
                  ? "bg-neutral-900 font-semibold text-white"
                  : "hover:bg-neutral-100"
              }`}
            >
              <span>All categories</span>
            </button>
            {facets.categories.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() =>
                  onChange({ ...filters, category: cat.value as CategorySlug })
                }
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-body transition-colors ${
                  filters.category === cat.value
                    ? "bg-neutral-900 font-semibold text-white"
                    : "hover:bg-neutral-100"
                }`}
              >
                <span>{cat.label}</span>
                <span className="text-caption opacity-70">{cat.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <h4 className="mb-2.5 text-caption-bold font-caption-bold uppercase tracking-wider text-subtext-color">
          Price
        </h4>
        <div className="space-y-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active =
              filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    minPrice: active ? undefined : preset.min,
                    maxPrice: active ? undefined : preset.max,
                  })
                }
                className={`block w-full cursor-pointer rounded-xl px-3 py-1.5 text-left text-body transition-colors ${
                  active
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "text-default-font hover:bg-neutral-100"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder={
              facets ? `Min (${formatINR(facets.priceRange.min)})` : "Min ₹"
            }
            value={filters.minPrice ?? ""}
            onChange={(e) =>
              onChange({
                ...filters,
                minPrice: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            className="w-full rounded-xl border border-neutral-border px-3 py-2 text-caption focus:border-brand-500 focus:outline-none"
          />
          <input
            type="number"
            min={0}
            placeholder={
              facets ? `Max (${formatINR(facets.priceRange.max)})` : "Max ₹"
            }
            value={filters.maxPrice ?? ""}
            onChange={(e) =>
              onChange({
                ...filters,
                maxPrice: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            className="w-full rounded-xl border border-neutral-border px-3 py-2 text-caption focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Brands */}
      {facets && facets.brands.length > 0 && (
        <div>
          <h4 className="mb-2.5 text-caption-bold font-caption-bold uppercase tracking-wider text-subtext-color">
            Brand
          </h4>
          <div className="space-y-2">
            {facets.brands.map((brand) => {
              const checked = filters.brands.includes(brand.value);
              return (
                <label
                  key={brand.value}
                  className="flex cursor-pointer items-center justify-between gap-2 text-body"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBrand(brand.value)}
                      className="h-4 w-4 rounded border-neutral-300 accent-brand-600"
                    />
                    <span>{brand.label}</span>
                  </span>
                  <span className="text-caption text-subtext-color">
                    {brand.count}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Rating */}
      <div>
        <h4 className="mb-2.5 text-caption-bold font-caption-bold uppercase tracking-wider text-subtext-color">
          Customer Rating
        </h4>
        <div className="space-y-1.5">
          {[4, 3].map((rating) => {
            const active = filters.minRating === rating;
            return (
              <button
                key={rating}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    minRating: active ? undefined : rating,
                  })
                }
                className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-body transition-colors ${
                  active
                    ? "bg-brand-50 font-semibold text-brand-700"
                    : "hover:bg-neutral-100"
                }`}
              >
                <span className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: rating }).map((_, i) => (
                    <FeatherStar key={i} className="h-3.5 w-3.5" />
                  ))}
                </span>
                <span>&amp; up</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div>
        <h4 className="mb-2.5 text-caption-bold font-caption-bold uppercase tracking-wider text-subtext-color">
          Availability
        </h4>
        <label className="flex cursor-pointer items-center gap-2.5 text-body">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) =>
              onChange({ ...filters, inStockOnly: e.target.checked })
            }
            className="h-4 w-4 rounded border-neutral-300 accent-brand-600"
          />
          <span>In stock only</span>
        </label>
      </div>
    </aside>
  );
}

