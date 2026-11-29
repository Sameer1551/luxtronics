"use client";

import { Heart } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { ICON_DEFAULTS } from "@/lib/tokens";

interface WishlistButtonProps {
  productId: number;
  productName: string;
  className?: string;
  showLabel?: boolean;
}

export function WishlistButton({
  productId,
  productName,
  className,
  showLabel = false,
}: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist } = useStore();
  const active = isInWishlist(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      aria-pressed={active}
      aria-label={
        active
          ? `Remove ${productName} from wishlist`
          : `Add ${productName} to wishlist`
      }
      className={`inline-flex items-center justify-center gap-2 transition-colors ${
        active
          ? "border-accent-gold-border bg-accent-gold-muted text-accent-gold"
          : "border-border-strong bg-bg-primary/85 text-ink-secondary hover:border-accent-gold-border hover:text-accent-gold"
      } ${className ?? ""}`}
    >
      <Heart
        size={ICON_DEFAULTS.sizeSm}
        strokeWidth={ICON_DEFAULTS.strokeWidth}
        fill={active ? "currentColor" : "none"}
        aria-hidden="true"
      />
      {showLabel && (
        <span className="text-xs font-medium uppercase tracking-[0.14em]">
          {active ? "Saved" : "Save"}
        </span>
      )}
    </button>
  );
}

