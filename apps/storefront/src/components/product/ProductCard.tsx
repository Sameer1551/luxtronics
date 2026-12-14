import React from "react";
import { FeatherHeart, FeatherShoppingBag, FeatherStar } from "../icons";
import { Link } from "../../router/Router";
import { useStore } from "../../state/StoreContext";
import type { Product } from "../../types/product";
import {
  FALLBACK_PRODUCT_IMAGE,
  formatINR,
  formatStockLabel,
} from "../../utils/format";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const stock = formatStockLabel(product.stockStatus);
  const primaryImage = product.images[0]?.url ?? FALLBACK_PRODUCT_IMAGE;

  const badgeStyles =
    product.badgeTone === "lime"
      ? "bg-lime text-neutral-900"
      : product.badgeTone === "ember"
      ? "bg-ember text-white"
      : "bg-neutral-900 text-white";

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1, product.variants?.[0]);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-neutral-border bg-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0px_12px_24px_-16px_rgba(23,20,25,0.28)]">
      {/* Balanced Image Stage */}
      <Link
        to={`/products/${product.slug}`}
        className={`relative flex w-full items-center justify-center overflow-hidden bg-neutral-50 ${
          compact ? "h-40 p-2.5" : "h-44 p-3"
        }`}
      >
        <img
          src={primaryImage}
          alt={product.images[0]?.alt ?? product.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
          className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
        />

        {product.badge && (
          <span
            className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${badgeStyles}`}
          >
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            wishlisted
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          className={`absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition-colors ${
            wishlisted
              ? "border-ember/30 bg-white text-ember shadow-xs"
              : "border-neutral-border bg-white/90 text-neutral-600 hover:text-ember"
          }`}
        >
          <FeatherHeart className="h-3.5 w-3.5" />
        </button>
      </Link>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between p-2.5">
        <div>
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-subtext-color">
              {product.brand ?? product.categoryName}
            </span>

            {typeof product.rating === "number" && (
              <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-default-font">
                <FeatherStar className="h-3 w-3 text-amber-500" />
                {product.rating.toFixed(1)}
                {typeof product.reviewCount === "number" && (
                  <span className="font-normal text-subtext-color">
                    ({product.reviewCount})
                  </span>
                )}
              </span>
            )}
          </div>

          <Link
            to={`/products/${product.slug}`}
            className="mt-1.5 block min-h-[38px] font-['Bricolage_Grotesque'] text-[14px] font-[700] leading-snug text-default-font transition-colors group-hover:text-brand-600 line-clamp-2"
          >
            {product.shortTitle ?? product.title}
          </Link>

          {!compact && product.highlights[0] && (
            <p className="mt-1.5 text-[11.5px] leading-snug text-subtext-color line-clamp-2">
              {product.highlights[0]}
            </p>
          )}
        </div>

        <div className="mt-2 pt-1">
          {/* Pricing */}
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="font-['Bricolage_Grotesque'] text-[16px] font-[800] text-default-font">
              {formatINR(product.sellingPrice)}
            </span>
            {product.mrpPrice && product.mrpPrice > product.sellingPrice && (
              <span className="text-[11px] text-neutral-400 line-through">
                {formatINR(product.mrpPrice)}
              </span>
            )}
            {product.discountLabel && (
              <span className="rounded bg-lime/65 px-1 py-0.5 text-[10px] font-bold text-neutral-900">
                {product.discountLabel}
              </span>
            )}
          </div>

          {/* Stock & Delivery */}
          <div className="mt-1 flex items-center justify-between gap-1 text-[10.5px]">
            <span
              className={
                stock.tone === "success"
                  ? "shrink-0 font-semibold text-emerald-700"
                  : stock.tone === "warning"
                  ? "shrink-0 font-semibold text-amber-700"
                  : "shrink-0 font-semibold text-ember"
              }
            >
              {stock.label}
            </span>
            <span className="truncate text-subtext-color">
              {product.deliveryEstimate}
            </span>
          </div>

          {/* Add to Bag */}
          <button
            type="button"
            disabled={product.stockStatus === "out_of_stock"}
            onClick={handleAdd}
            className="mt-2 flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
          >
            <FeatherShoppingBag className="h-3.5 w-3.5" />
            {product.stockStatus === "out_of_stock"
              ? "Out of stock"
              : "Add to bag"}
          </button>
        </div>
      </div>
    </article>
  );
}
