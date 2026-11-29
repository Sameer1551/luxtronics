"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/types/product";
import { formatInr } from "@/data/demoProducts";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductImage } from "@/components/ui/ProductImage";

interface ProductCarouselProps {
  id: string;
  eyebrow: string;
  title: string;
  products: Product[];
}

export function ProductCarousel({
  id,
  eyebrow,
  title,
  products,
}: ProductCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(products.length > 1);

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
  }, [updateScrollBounds, products.length]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.floor(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  if (products.length === 0) return null;

  return (
    <section aria-labelledby={id} className="space-y-5 border-t border-border-subtle pt-12">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
            {eyebrow}
          </p>
          <h2
            id={id}
            className="font-display text-2xl sm:text-3xl font-medium text-ink-primary"
          >
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!canScrollLeft}
            onClick={() => scrollByAmount("left")}
            aria-label={`Scroll ${title} left`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-bg-charcoal text-ink-primary transition-colors hover:border-accent-gold-border hover:text-accent-gold disabled:opacity-35 disabled:pointer-events-none"
          >
            <ChevronLeft size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!canScrollRight}
            onClick={() => scrollByAmount("right")}
            aria-label={`Scroll ${title} right`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-bg-charcoal text-ink-primary transition-colors hover:border-accent-gold-border hover:text-accent-gold disabled:opacity-35 disabled:pointer-events-none"
          >
            <ChevronRight size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={updateScrollBounds}
        className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
      >
        {products.map((item) => (
          <article
            key={item.id}
            className="group snap-start shrink-0 w-[230px] sm:w-[260px] flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-charcoal overflow-hidden transition-colors hover:border-accent-gold-border hover:bg-bg-elevated"
          >
            <div className="relative aspect-square w-full overflow-hidden bg-bg-primary border-b border-border-subtle">
              <Link href={`/products/${item.slug}`} className="block h-full w-full">
                <ProductImage
                  src={item.images[0]}
                  alt={item.name}
                  width={400}
                  height={400}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>
            </div>

            <div className="p-4 space-y-2">
              <p className="text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                {item.category}
              </p>
              <h3 className="text-sm font-medium text-ink-primary line-clamp-2 min-h-[2.5rem] group-hover:text-accent-gold transition-colors">
                <Link href={`/products/${item.slug}`}>{item.name}</Link>
              </h3>
              <p className="font-mono text-sm font-medium text-ink-primary pt-1">
                {formatInr(item.sellingPrice)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

