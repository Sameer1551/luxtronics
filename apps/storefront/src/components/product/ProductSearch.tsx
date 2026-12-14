import React, { useEffect, useRef, useState } from "react";
import { FeatherChevronDown, FeatherSearch, FeatherX } from "../icons";
import { useNavigate } from "../../router/Router";
import { productRepository } from "../../services/productRepository";
import type { CategorySlug, Product } from "../../types/product";
import { FALLBACK_PRODUCT_IMAGE, formatINR } from "../../utils/format";

const SCOPES: { label: string; slug: CategorySlug }[] = [
  { label: "All", slug: "all" },
  { label: "Rugged Phones", slug: "rugged-phones" },
  { label: "Audio Devices", slug: "audio-devices" },
  { label: "Smart Wearables", slug: "smart-wearables" },
  { label: "Charging Gear", slug: "charging-gear" },
];

interface ProductSearchProps {
  initialQuery?: string;
  initialCategory?: CategorySlug;
  compact?: boolean;
}

export function ProductSearch({
  initialQuery = "",
  initialCategory = "all",
  compact = false,
}: ProductSearchProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const [scope, setScope] = useState<CategorySlug>(initialCategory);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(false);
        setScopeOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await productRepository.queryProducts({
          query: trimmed,
          category: scope,
          page: 1,
          pageSize: 5,
        });
        if (!cancelled) {
          setSuggestions(res.items);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, scope]);

  const activeScopeLabel =
    SCOPES.find((s) => s.slug === scope)?.label ?? "All";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpenDropdown(false);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (scope !== "all") params.set("category", scope);
    navigate(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div ref={wrapperRef} className="relative flex-1">
      <form
        onSubmit={handleSubmit}
        className={`flex w-full items-center rounded-xl border border-neutral-border bg-white shadow-xs transition-all focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 ${
          compact ? "h-10" : "h-11"
        }`}
      >
        {/* Scope dropdown */}
        <div className="relative h-full">
          <button
            type="button"
            onClick={() => setScopeOpen((prev) => !prev)}
            className="flex h-full cursor-pointer items-center gap-1.5 rounded-l-xl border-r border-neutral-border bg-neutral-50 px-3 text-caption-bold font-caption-bold text-neutral-700 hover:bg-neutral-100 mobile:hidden"
            aria-label="Search category scope"
          >
            <span className="whitespace-nowrap">{activeScopeLabel}</span>
            <FeatherChevronDown className="h-3.5 w-3.5 text-subtext-color" />
          </button>

          {scopeOpen && (
            <div className="absolute left-0 top-full z-40 mt-1.5 w-44 rounded-xl border border-neutral-border bg-white p-1 shadow-lg">
              {SCOPES.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => {
                    setScope(item.slug);
                    setScopeOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-caption font-caption transition-colors ${
                    scope === item.slug
                      ? "bg-brand-50 font-semibold text-brand-700"
                      : "text-default-font hover:bg-neutral-50"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Input */}
        <input
          type="text"
          value={query}
          onFocus={() => setOpenDropdown(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpenDropdown(true);
          }}
          placeholder="Search rugged phones, ANC audio, titanium wearables, GaN chargers..."
          className="h-full w-full bg-transparent px-3.5 text-body font-body text-default-font placeholder:text-neutral-400 focus:outline-none"
          aria-label="Search products"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSuggestions([]);
            }}
            className="mr-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-default-font"
            aria-label="Clear search"
          >
            <FeatherX className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="submit"
          className="m-1 flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 text-caption-bold font-caption-bold text-white transition-colors hover:bg-brand-600"
          aria-label="Submit search"
        >
          <FeatherSearch className="h-4 w-4" />
          <span className="mobile:hidden">Search</span>
        </button>
      </form>

      {/* Suggestions Dropdown */}
      {openDropdown && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-neutral-border bg-white shadow-xl">
          {loading ? (
            <div className="px-4 py-3 text-caption font-caption text-subtext-color">
              Searching Luxtronics catalogue...
            </div>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-4 text-caption font-caption text-subtext-color">
              No matching products for &ldquo;{query.trim()}&rdquo;. Press Enter
              to view all search options.
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {suggestions.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    setOpenDropdown(false);
                    navigate(`/products/${product.slug}`);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-neutral-50"
                >
                  <img
                    src={product.images[0]?.url ?? FALLBACK_PRODUCT_IMAGE}
                    alt={product.shortTitle ?? product.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-11 w-11 rounded-lg bg-neutral-50 object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-bold font-body-bold text-default-font">
                      {product.shortTitle ?? product.title}
                    </p>
                    <p className="text-caption font-caption text-subtext-color">
                      {product.brand ? `${product.brand} · ` : ""}
                      {product.categoryName}
                    </p>
                  </div>
                  <span className="text-body-bold font-body-bold text-default-font">
                    {formatINR(product.sellingPrice)}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={handleSubmit}
                className="flex w-full cursor-pointer items-center justify-center bg-neutral-50 py-2.5 text-caption-bold font-caption-bold text-brand-600 hover:bg-neutral-100"
              >
                View all results for &ldquo;{query.trim()}&rdquo;
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

