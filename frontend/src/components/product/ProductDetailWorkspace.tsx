"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { BRAND_INFO } from "@/data/homepageContent";
import type { Product, ProductVariant } from "@/types/product";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useStore } from "@/components/providers/StoreProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { ProductGallery } from "@/components/product/ProductGallery";

interface ProductDetailWorkspaceProps {
  product: Product;
  averageRating: number;
  reviewCount: number;
}

export function ProductDetailWorkspace({
  product,
  averageRating,
  reviewCount,
}: ProductDetailWorkspaceProps) {
  const { addToCart } = useStore();
  const { formatPrice } = useCurrency();
  const variants = product.variants ?? [];
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    variants[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [pincode, setPincode] = useState("");
  const [pinMessage, setPinMessage] = useState<{
    valid: boolean;
    text: string;
  } | null>(null);

  const activeImages =
    selectedVariant?.images && selectedVariant.images.length > 0
      ? selectedVariant.images
      : product.images;

  const effectivePrice =
    product.sellingPrice + (selectedVariant?.priceDelta ?? 0);
  const effectiveSku = selectedVariant
    ? `${product.supplierItemNo}-${selectedVariant.skuSuffix}`
    : product.supplierItemNo;
  const effectiveAvailability =
    selectedVariant?.availability ?? product.stockStatus;
  const isUnavailable = effectiveAvailability === "OUT_OF_STOCK";

  const handleAddToCart = () => {
    if (isUnavailable) return;
    addToCart(product, quantity, selectedVariant);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2500);
  };

  const handlePinCheck = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPinMessage({
        valid: false,
        text: "Invalid PIN code. Enter a 6-digit Indian postal PIN (e.g. 201304).",
      });
      return;
    }
    setPinMessage({
      valid: true,
      text: `Demo estimate for PIN ${cleaned}: Pan-India courier & COD eligibility confirmed at live checkout.`,
    });
  };

  return (
    <>
      {/* 3-Column Amazon-Inspired Desktop Layout: 48% Gallery | 32% Info | 20% Sticky Purchase */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(270px,0.68fr)] xl:gap-10 lg:items-start">
        {/* COLUMN 1: Advanced Product Image Gallery */}
        <div>
          <ProductGallery images={activeImages} productName={product.name} />
        </div>

        {/* COLUMN 2: Product Information & Variants */}
        <div className="space-y-5">
          <div className="space-y-2 border-b border-border-subtle pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-accent-gold">
                {product.brand} · {product.category}
              </span>
              <span className="rounded border border-border-strong bg-bg-charcoal px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                SKU: {effectiveSku}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-medium leading-tight text-ink-primary">
              {product.name}
            </h1>

            {/* Demo Rating Summary Link */}
            <a
              href="#customer-reviews"
              className="inline-flex items-center gap-2 text-xs text-ink-secondary hover:text-accent-gold transition-colors"
            >
              <span className="inline-flex items-center gap-1 text-accent-gold">
                <Star size={13} fill="currentColor" aria-hidden="true" />
                <span className="font-mono font-medium">{averageRating.toFixed(1)}</span>
              </span>
              <span className="text-ink-muted">
                ({reviewCount} sample demo reviews)
              </span>
            </a>
          </div>

          {/* Price & GST Block */}
          <div className="space-y-1.5 border-b border-border-subtle pb-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-2xl sm:text-3xl font-medium text-ink-primary">
                {formatPrice(effectivePrice)}
              </span>
              <span className="rounded-full border border-accent-gold-border bg-accent-gold-muted px-2.5 py-0.5 text-[11px] font-medium text-accent-gold">
                {isUnavailable ? "Unavailable" : "Demo Availability"}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Illustrative demonstration price · GST invoicing &amp; live
              supplier pricing confirmed in Phase 2.
            </p>
          </div>

          {/* Variants & Swatches */}
          {variants.length > 0 && (
            <div className="space-y-3 border-b border-border-subtle pb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary">
                  Configuration
                </span>
                {selectedVariant && (
                  <span className="text-xs text-ink-primary font-medium">
                    {selectedVariant.label}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const active = selectedVariant?.id === variant.id;
                  const disabled = variant.availability === "OUT_OF_STOCK";
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedVariant(variant)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        disabled
                          ? "cursor-not-allowed border-border-subtle bg-bg-charcoal/50 text-ink-muted opacity-50"
                          : active
                            ? "border-accent-gold bg-accent-gold-muted text-accent-gold"
                            : "border-border-strong bg-bg-charcoal text-ink-secondary hover:border-accent-gold-border hover:text-ink-primary"
                      }`}
                    >
                      {variant.swatchHex && (
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/25 shrink-0"
                          style={{ backgroundColor: variant.swatchHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{variant.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Description & Key Highlights */}
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-ink-secondary">
              {product.description}
            </p>

            {product.highlights.length > 0 && (
              <div className="rounded-xl border border-border-subtle bg-bg-charcoal p-4 space-y-2">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Key Highlights
                </h2>
                <ul className="space-y-1.5 text-sm text-ink-secondary">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* COLUMN 3: Sticky Purchase Panel */}
        <aside
          aria-label="Purchase options"
          className="lg:sticky lg:top-24 rounded-2xl border border-border-subtle bg-bg-charcoal p-5 space-y-5"
        >
          <div className="space-y-1 border-b border-border-subtle pb-4">
            <p className="font-mono text-2xl font-medium text-ink-primary">
              {formatPrice(effectivePrice)}
            </p>
            <p className="text-xs font-medium text-accent-gold">
              {isUnavailable ? "Currently Unavailable" : "Demo Stock Ready"}
            </p>
            <p className="text-[11px] text-ink-muted">
              Illustrative demo pricing · Tax invoice on order
            </p>
          </div>

          {/* Quantity */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary">
              Quantity
            </span>
            <div
              className="inline-flex h-9 items-center rounded-lg border border-border-strong bg-bg-primary"
              aria-label="Quantity selector"
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-full w-8 items-center justify-center text-ink-secondary hover:text-ink-primary"
              >
                <Minus size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              </button>
              <span className="w-8 text-center font-mono text-xs text-ink-primary">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="flex h-full w-8 items-center justify-center text-ink-secondary hover:text-ink-primary"
              >
                <Plus size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={isUnavailable}
              onClick={handleAddToCart}
              className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-4 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary transition-colors hover:bg-accent-gold-hover disabled:opacity-50"
            >
              {addedFeedback ? (
                <>
                  <Check size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>

            <a
              href={BRAND_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border-strong bg-bg-elevated px-4 text-xs font-medium uppercase tracking-[0.14em] text-ink-primary hover:border-accent-gold-border hover:text-accent-gold transition-colors"
            >
              <MessageCircle size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              <span>WhatsApp Advisory</span>
            </a>

            {addedFeedback && (
              <Link
                href="/cart"
                className="block text-center text-xs font-medium uppercase tracking-[0.14em] text-accent-gold underline underline-offset-4 pt-1"
              >
                View Bag &amp; Subtotal →
              </Link>
            )}
          </div>

          {/* Delivery PIN-Code Checker */}
          <form
            onSubmit={handlePinCheck}
            className="space-y-2 border-t border-border-subtle pt-4"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink-primary">
              <MapPin size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} className="text-accent-gold" aria-hidden="true" />
              <span>Delivery Check (Demo)</span>
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="pincode-input" className="sr-only">
                6-digit PIN code
              </label>
              <input
                id="pincode-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="PIN (e.g. 201304)"
                className="h-9 min-w-0 flex-1 rounded-lg border border-border-strong bg-bg-primary px-2.5 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-gold focus:outline-none"
              />
              <button
                type="submit"
                className="h-9 shrink-0 rounded-lg border border-border-strong bg-bg-elevated px-3 text-xs font-medium text-accent-gold hover:border-accent-gold-border"
              >
                Check
              </button>
            </div>

            {pinMessage && (
              <p
                role="status"
                className={`text-[11px] leading-relaxed ${
                  pinMessage.valid ? "text-ink-secondary" : "text-status-error"
                }`}
              >
                {pinMessage.text}
              </p>
            )}
          </form>

          {/* Shipping, Returns & Warranty Summary */}
          <ul className="space-y-2 border-t border-border-subtle pt-4 text-[11px] text-ink-secondary">
            <li className="flex items-start gap-2">
              <Truck size={13} className="mt-0.5 shrink-0 text-accent-gold" aria-hidden="true" />
              <span>Pan-India dispatch · Terms confirmed at checkout</span>
            </li>
            <li className="flex items-start gap-2">
              <RotateCcw size={13} className="mt-0.5 shrink-0 text-accent-gold" aria-hidden="true" />
              <span>Replacement policy governed by merchant terms</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck size={13} className="mt-0.5 shrink-0 text-accent-gold" aria-hidden="true" />
              <span>Demo warranty disclaimer · Verified on invoice</span>
            </li>
          </ul>
        </aside>
      </div>

      {/* Mobile Sticky Add to Bag Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border-subtle bg-bg-primary/95 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-base font-medium text-ink-primary">
              {formatPrice(effectivePrice)}
            </p>
            <p className="text-[10px] text-ink-muted truncate max-w-[160px]">
              {selectedVariant ? selectedVariant.label : product.name}
            </p>
          </div>
          <button
            type="button"
            disabled={isUnavailable}
            onClick={handleAddToCart}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary"
          >
            {addedFeedback ? "Added" : "Add to Bag"}
          </button>
        </div>
      </div>
    </>
  );
}

