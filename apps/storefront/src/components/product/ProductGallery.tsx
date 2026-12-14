import React, { useState } from "react";
import { FeatherX, FeatherZoomIn } from "../icons";
import type { ProductImage } from "../../types/product";
import { FALLBACK_PRODUCT_IMAGE } from "../../utils/format";

interface ProductGalleryProps {
  images: ProductImage[];
  title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const safeImages: ProductImage[] =
    images.length > 0
      ? images
      : [{ id: "fallback", url: FALLBACK_PRODUCT_IMAGE, alt: title }];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeImage = safeImages[selectedIdx] ?? safeImages[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4 mobile:flex-col-reverse">
        {/* Vertical Thumbnails (Desktop) / Horizontal (Mobile) */}
        {safeImages.length > 1 && (
          <div className="flex flex-col gap-2.5 mobile:flex-row mobile:overflow-x-auto">
            {safeImages.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                onMouseEnter={() => setSelectedIdx(idx)}
                aria-label={`View image ${idx + 1} of ${title}`}
                className={`h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border bg-white p-1.5 transition-all ${
                  selectedIdx === idx
                    ? "border-brand-600 ring-2 ring-brand-500/20"
                    : "border-neutral-border hover:border-neutral-400"
                }`}
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        )}

        {/* Main Image Stage with Hover Zoom */}
        <div
          onMouseEnter={() => setZoomed(true)}
          onMouseLeave={() => setZoomed(false)}
          onMouseMove={handleMouseMove}
          onClick={() => setLightboxOpen(true)}
          className="relative flex aspect-square flex-1 cursor-zoom-in items-center justify-center overflow-hidden rounded-3xl border border-neutral-border bg-white p-8"
        >
          <img
            src={activeImage.url}
            alt={activeImage.alt}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            style={
              zoomed
                ? {
                    transform: "scale(1.65)",
                    transformOrigin: `${origin.x}% ${origin.y}%`,
                  }
                : undefined
            }
            className="h-full w-full object-contain transition-transform duration-150"
          />

          <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-neutral-border bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-default-font shadow-xs">
            <FeatherZoomIn className="h-3.5 w-3.5 text-brand-600" />
            Hover to zoom · Click to expand
          </span>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl rounded-3xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close image preview"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-neutral-100 hover:bg-neutral-200"
            >
              <FeatherX className="h-4 w-4" />
            </button>
            <img
              src={activeImage.url}
              alt={activeImage.alt}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }}
              className="mx-auto max-h-[72vh] w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

