"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { ALL_DEMO_PRODUCTS } from "@/data/demoProducts";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductImage } from "@/components/ui/ProductImage";
import { PriceText } from "@/components/ui/PriceText";

interface HeaderSearchProps {
  compact?: boolean;
  onNavigate?: () => void;
}

export function HeaderSearch({
  compact = false,
  onNavigate,
}: HeaderSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();

  const matches = useMemo(() => {
    if (!trimmed) return [];
    const needle = trimmed.toLowerCase();
    return ALL_DEMO_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.brand.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle) ||
        p.supplierItemNo.toLowerCase().includes(needle)
    ).slice(0, 6);
  }, [trimmed]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const submitSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!trimmed) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (!open || matches.length === 0) {
      if (e.key === "Escape") setOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (e.key === "Enter" && activeIndex >= 0 && matches[activeIndex]) {
      e.preventDefault();
      const target = matches[activeIndex];
      setOpen(false);
      onNavigate?.();
      router.push(`/products/${target.slug}`);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={submitSearch}
        role="search"
        className={`flex w-full items-center overflow-hidden rounded-lg border border-border-strong bg-bg-charcoal focus-within:border-accent-gold transition-colors ${
          compact ? "h-9" : "h-9"
        }`}
      >
        <label htmlFor={compact ? "mobile-header-search" : "desktop-header-search"} className="sr-only">
          Search smartphones, audio, wearables and accessories
        </label>
        <input
          id={compact ? "mobile-header-search" : "desktop-header-search"}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search smartphones, audio, wearables..."
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-xs text-ink-primary placeholder:text-ink-muted focus:outline-none"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(-1);
            }}
            aria-label="Clear search"
            className="flex h-7 w-7 shrink-0 items-center justify-center text-ink-muted hover:text-ink-primary"
          >
            <X size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </button>
        )}

        <button
          type="submit"
          aria-label="Submit search"
          className="flex h-full shrink-0 items-center justify-center gap-1.5 bg-accent-gold px-3 text-xs font-semibold text-bg-primary transition-colors hover:bg-accent-gold-hover"
        >
          <Search size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          {!compact && <span className="hidden sm:inline">Search</span>}
        </button>
      </form>

      {/* Live Search Suggestions Dropdown */}
      {open && trimmed.length > 0 && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute inset-x-0 top-full mt-2 rounded-2xl border border-border-strong bg-bg-charcoal shadow-2xl overflow-hidden z-50"
        >
          {matches.length === 0 ? (
            <div className="p-5 text-center space-y-2">
              <p className="text-sm text-ink-primary">
                No matching products for &ldquo;{trimmed}&rdquo;
              </p>
              <p className="text-xs text-ink-muted">
                Try searching for Tank X, RugKing, ANC, Smartwatch, or GaN.
              </p>
              <Link
                href="/shop"
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="inline-block pt-1 text-xs font-medium text-accent-gold hover:underline"
              >
                Browse all 20 products →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {matches.map((product, idx) => {
                const highlighted = idx === activeIndex;
                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    role="option"
                    aria-selected={highlighted}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className={`flex items-center gap-3.5 px-4 py-2.5 transition-colors ${
                      highlighted ? "bg-bg-elevated" : "hover:bg-bg-elevated/70"
                    }`}
                  >
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-bg-primary">
                      <ProductImage
                        src={product.images[0]}
                        alt={product.name}
                        width={64}
                        height={64}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-primary">
                        {product.name}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {product.brand} · {product.category}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-medium text-accent-gold">
                      <PriceText amountInr={product.sellingPrice} />
                    </span>
                  </Link>
                );
              })}
              <Link
                href={`/shop?q=${encodeURIComponent(trimmed)}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="block bg-bg-primary/60 px-4 py-2.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-accent-gold hover:bg-bg-elevated"
              >
                View all results for &ldquo;{trimmed}&rdquo; →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

