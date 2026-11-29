"use client";

import { useState } from "react";
import Image from "next/image";
import { Cpu } from "lucide-react";
import { ICON_DEFAULTS } from "@/lib/tokens";

interface ProductImageProps {
  src?: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
}

/**
 * Renders a Next.js Image with an automatic Dark Luxury studio fallback
 * if the source fails to load or is missing.
 */
export function ProductImage({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-bg-charcoal text-ink-muted ${className ?? ""}`}
      >
        <Cpu
          size={ICON_DEFAULTS.sizeLg}
          strokeWidth={ICON_DEFAULTS.strokeWidth}
          className="text-accent-gold/60 mb-2"
          aria-hidden="true"
        />
        <span className="text-[11px] uppercase tracking-[0.18em] text-ink-muted">
          Luxtronics Studio
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      unoptimized={src.endsWith(".svg")}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

