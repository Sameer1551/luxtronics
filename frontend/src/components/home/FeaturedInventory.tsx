"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { DEMO_INVENTORY_PRODUCTS } from "@/data/demoProducts";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductImage } from "@/components/ui/ProductImage";
import { PriceText } from "@/components/ui/PriceText";

export function FeaturedInventory() {
  const inventoryItems = DEMO_INVENTORY_PRODUCTS.filter((p) => !p.featured).slice(0, 10);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(inventoryItems.length > 1);

  const updateScrollBounds = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollBounds();
    window.addEventListener("resize", updateScrollBounds);
    return () => window.removeEventListener("resize", updateScrollBounds);
  }, [updateScrollBounds]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.floor(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-labelledby="inventory-heading"
      className="border-b border-border-subtle bg-bg-primary py-8 lg:py-10"
    >
      <div className="lux-container space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              From Our Catalogue
            </p>
            <h2
              id="inventory-heading"
              className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary"
            >
              Featured Inventory
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-accent-gold hover:text-accent-gold-hover transition-colors"
          >
            <span>Explore full inventory</span>
            <ArrowRight size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </Link>
        </div>

        <div className="relative">
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label="Scroll Featured Inventory left"
              className="absolute left-2 sm:left-3 top-[38%] -translate-y-1/2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-bg-primary/90 text-ink-primary shadow-xl backdrop-blur-md transition-all hover:border-accent-gold hover:text-accent-gold"
            >
              <ChevronLeft size={20} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
          )}

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label="Scroll Featured Inventory right"
              className="absolute right-2 sm:right-3 top-[38%] -translate-y-1/2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-bg-primary/90 text-ink-primary shadow-xl backdrop-blur-md transition-all hover:border-accent-gold hover:text-accent-gold"
            >
              <ChevronRight size={20} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
          )}

          <div
            ref={trackRef}
            onScroll={updateScrollBounds}
            className="no-scrollbar flex gap-5 overflow-x-auto pb-1 snap-x snap-mandatory scroll-smooth"
          >
            {inventoryItems.map((product) => (
              <article
                key={product.id}
                className="group snap-start shrink-0 w-[250px] sm:w-[275px] flex flex-col rounded-xl border border-border-subtle bg-bg-charcoal transition-colors duration-300 hover:border-accent-gold-border hover:bg-bg-elevated overflow-hidden"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-bg-primary border-b border-border-subtle">
                  <Link href={`/products/${product.slug}`} className="block h-full w-full">
                    <ProductImage
                      src={product.images[0]}
                      alt={product.name}
                      width={600}
                      height={600}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                        {product.category}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                        Demo Item
                      </span>
                    </div>

                    <h3 className="font-medium text-ink-primary leading-snug text-base line-clamp-2 min-h-[2.75rem] group-hover:text-accent-gold transition-colors">
                      <Link href={`/products/${product.slug}`}>{product.name}</Link>
                    </h3>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4">
                    <div>
                      <p className="font-mono text-base font-medium text-ink-primary">
                        <PriceText amountInr={product.sellingPrice} />
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Demo estimate · Incl. GST
                      </p>
                    </div>

                    <Link
                      href={`/products/${product.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-accent-gold transition-colors hover:text-accent-gold-hover"
                    >
                      <span>View</span>
                      <ArrowRight
                        size={ICON_DEFAULTS.sizeSm}
                        strokeWidth={ICON_DEFAULTS.strokeWidth}
                        className="transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
