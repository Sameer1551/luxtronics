"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn } from "lucide-react";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductImage } from "@/components/ui/ProductImage";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : [""];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [hoverOrigin, setHoverOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const clampedIndex = activeIndex < safeImages.length ? activeIndex : 0;
  const activeSrc = safeImages[clampedIndex] ?? safeImages[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % safeImages.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex(
          (prev) => (prev - 1 + safeImages.length) % safeImages.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, safeImages.length]);

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + safeImages.length) % safeImages.length
    );
    setZoomed(false);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % safeImages.length);
    setZoomed(false);
  };

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-3.5">
      {/* Thumbnails: Vertical on Desktop, Horizontal on Mobile */}
      {safeImages.length > 1 && (
        <div
          role="list"
          aria-label="Product image thumbnails"
          className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto lg:max-h-[540px] pb-1 lg:pb-0 lg:w-[76px] shrink-0"
        >
          {safeImages.map((src, idx) => {
            const isActive = idx === clampedIndex;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setZoomed(false);
                }}
                aria-label={`View product image ${idx + 1}`}
                aria-current={isActive ? "true" : undefined}
                className={`relative h-16 w-16 lg:h-[76px] lg:w-[76px] shrink-0 overflow-hidden rounded-xl border bg-bg-charcoal transition-all ${
                  isActive
                    ? "border-accent-gold ring-1 ring-accent-gold"
                    : "border-border-subtle opacity-70 hover:opacity-100 hover:border-border-strong"
                }`}
              >
                <ProductImage
                  src={src}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  width={160}
                  height={160}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Primary Image Stage */}
      <div className="relative flex-1 aspect-square w-full overflow-hidden rounded-2xl border border-border-subtle bg-bg-charcoal group">
        <div
          onClick={() => setZoomed((z) => !z)}
          onMouseMove={(e) => {
            if (!zoomed) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            setHoverOrigin({ x, y });
          }}
          style={
            zoomed
              ? { transformOrigin: `${hoverOrigin.x}% ${hoverOrigin.y}%` }
              : undefined
          }
          className={`h-full w-full transition-transform duration-300 ease-out ${
            zoomed
              ? "scale-[1.75] cursor-zoom-out"
              : "scale-100 cursor-zoom-in group-hover:scale-[1.03]"
          }`}
        >
          <ProductImage
            src={activeSrc}
            alt={`${productName} — view ${clampedIndex + 1}`}
            width={900}
            height={900}
            priority
            className="h-full w-full object-cover"
          />
        </div>

        {/* Top Controls: Counter + Zoom + Lightbox */}
        <div className="absolute left-3.5 top-3.5 rounded-full border border-border-strong bg-bg-primary/85 px-2.5 py-1 font-mono text-[11px] text-ink-secondary backdrop-blur-sm">
          {clampedIndex + 1} / {safeImages.length}
        </div>

        <div className="absolute right-3.5 top-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? "Reset zoom" : "Zoom image"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-bg-primary/85 text-ink-primary backdrop-blur-sm hover:border-accent-gold-border hover:text-accent-gold transition-colors"
          >
            <ZoomIn size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open full-screen gallery"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-bg-primary/85 text-ink-primary backdrop-blur-sm hover:border-accent-gold-border hover:text-accent-gold transition-colors"
          >
            <Maximize2 size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </button>
        </div>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-bg-primary/80 text-ink-primary opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:border-accent-gold-border"
            >
              <ChevronLeft size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-bg-primary/80 text-ink-primary opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:border-accent-gold-border"
            >
              <ChevronRight size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Full-Screen Gallery Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} full-screen gallery`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-primary/95 p-4 sm:p-8 backdrop-blur-md"
        >
          <div className="absolute left-5 top-5 rounded-full border border-border-strong bg-bg-charcoal px-3 py-1 font-mono text-xs text-ink-secondary">
            {clampedIndex + 1} / {safeImages.length}
          </div>

          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close full-screen viewer"
            className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-bg-charcoal text-ink-primary hover:border-accent-gold-border hover:text-accent-gold"
          >
            <X size={18} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </button>

          {safeImages.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-4 sm:left-8 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-bg-charcoal text-ink-primary hover:border-accent-gold-border"
            >
              <ChevronLeft size={18} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
          )}

          <div className="relative max-h-[82vh] max-w-3xl w-full aspect-square overflow-hidden rounded-2xl border border-border-subtle bg-bg-charcoal">
            <ProductImage
              src={activeSrc}
              alt={`${productName} — full view ${clampedIndex + 1}`}
              width={1000}
              height={1000}
              className="h-full w-full object-contain"
            />
          </div>

          {safeImages.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-4 sm:right-8 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-bg-charcoal text-ink-primary hover:border-accent-gold-border"
            >
              <ChevronRight size={18} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
