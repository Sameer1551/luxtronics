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
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeSrc = safeImages[activeIndex] ?? safeImages[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % safeImages.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, safeImages.length]);

  return (
    <div className="space-y-4">
      {/* Main Studio Frame */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border-subtle bg-bg-charcoal group">
        <div
          onClick={() => setZoomed((z) => !z)}
          className={`h-full w-full cursor-zoom-in transition-transform duration-500 ease-out ${
            zoomed ? "scale-125 cursor-zoom-out" : "scale-100"
          }`}
        >
          <ProductImage
            src={activeSrc}
            alt={`${productName} — view ${activeIndex + 1}`}
            width={800}
            height={800}
            priority
            className="h-full w-full object-cover"
          />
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
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3" role="list" aria-label="Product thumbnails">
          {safeImages.map((src, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setZoomed(false);
                }}
                aria-label={`View image ${idx + 1}`}
                aria-current={isActive ? "true" : undefined}
                className={`relative aspect-square overflow-hidden rounded-xl border bg-bg-charcoal transition-all ${
                  isActive
                    ? "border-accent-gold ring-1 ring-accent-gold"
                    : "border-border-subtle opacity-75 hover:opacity-100 hover:border-border-strong"
                }`}
              >
                <ProductImage
                  src={src}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  width={180}
                  height={180}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Full-Screen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} full-screen gallery`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-primary/95 p-4 sm:p-8 backdrop-blur-md"
        >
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
              onClick={() =>
                setActiveIndex(
                  (prev) => (prev - 1 + safeImages.length) % safeImages.length
                )
              }
              aria-label="Previous image"
              className="absolute left-4 sm:left-8 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-bg-charcoal text-ink-primary hover:border-accent-gold-border"
            >
              <ChevronLeft size={18} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
          )}

          <div className="relative max-h-[82vh] max-w-3xl w-full aspect-square overflow-hidden rounded-2xl border border-border-subtle bg-bg-charcoal">
            <ProductImage
              src={activeSrc}
              alt={`${productName} — full view`}
              width={1000}
              height={1000}
              className="h-full w-full object-contain"
            />
          </div>

          {safeImages.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev + 1) % safeImages.length)
              }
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

