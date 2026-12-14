import React, { useRef } from "react";
import { FeatherChevronLeft, FeatherChevronRight } from "../icons";
import { Link } from "../../router/Router";
import type { Product } from "../../types/product";
import { ProductCard } from "./ProductCard";

interface ProductCarouselProps {
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllTo?: string;
  viewAllLabel?: string;
  compactCards?: boolean;
  headerRight?: React.ReactNode;
}

export function ProductCarousel({
  title,
  subtitle,
  products,
  viewAllTo,
  viewAllLabel = "See all",
  compactCards = false,
  headerRight,
}: ProductCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) {
    return null;
  }

  const scrollByAmount = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full">
      <div className="mb-2.5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-['Bricolage_Grotesque'] text-[20px] font-[800] tracking-tight text-default-font mobile:text-[18px]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-caption font-body text-subtext-color">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {headerRight}
          {viewAllTo && (
            <Link
              to={viewAllTo}
              className="text-caption-bold font-caption-bold text-brand-600 hover:text-brand-700"
            >
              {viewAllLabel} →
            </Link>
          )}
        </div>
      </div>

      <div className="relative group/carousel">
        {/* Left Floating Arrow */}
        <button
          type="button"
          onClick={() => scrollByAmount("prev")}
          aria-label={`Scroll ${title} left`}
          className="absolute left-1.5 top-1/2 z-10 flex h-10 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border-2 border-neutral-900 bg-white/95 text-default-font shadow-md backdrop-blur-xs transition-all hover:bg-neutral-900 hover:text-white hover:scale-105 mobile:h-8 mobile:w-7"
        >
          <FeatherChevronLeft className="h-5 w-5" />
        </button>

        {/* Horizontal Single-Row Track */}
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 scroll-smooth [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: "none" }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[215px] shrink-0 snap-start mobile:w-[175px]"
            >
              <ProductCard product={product} compact={compactCards} />
            </div>
          ))}
        </div>

        {/* Right Floating Arrow */}
        <button
          type="button"
          onClick={() => scrollByAmount("next")}
          aria-label={`Scroll ${title} right`}
          className="absolute right-1.5 top-1/2 z-10 flex h-10 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border-2 border-neutral-900 bg-white/95 text-default-font shadow-md backdrop-blur-xs transition-all hover:bg-neutral-900 hover:text-white hover:scale-105 mobile:h-8 mobile:w-7"
        >
          <FeatherChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
