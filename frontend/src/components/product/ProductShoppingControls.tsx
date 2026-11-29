"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, MapPin, MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react";
import { formatInr } from "@/data/demoProducts";
import { BRAND_INFO } from "@/data/homepageContent";
import type { Product, ProductVariant } from "@/types/product";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useStore } from "@/components/providers/StoreProvider";
import { WishlistButton } from "@/components/ui/WishlistButton";

interface ProductShoppingControlsProps {
  product: Product;
}

export function ProductShoppingControls({ product }: ProductShoppingControlsProps) {
  const { addToCart } = useStore();
  const variants = product.variants ?? [];
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    variants[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [pincode, setPincode] = useState("");
  const [pinMessage, setPinMessage] = useState<string | null>(null);

  const effectivePrice =
    product.sellingPrice + (selectedVariant?.priceDelta ?? 0);
  const effectiveSku = selectedVariant
    ? `${product.supplierItemNo}-${selectedVariant.skuSuffix}`
    : product.supplierItemNo;

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedVariant);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2500);
  };

  const handlePinCheck = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPinMessage("Please enter a valid 6-digit Indian PIN code.");
      return;
    }
    setPinMessage(
      `Demo estimate for PIN ${cleaned}: Pan-India courier & COD eligibility will be verified at live checkout.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Meta */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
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

        <div className="flex flex-wrap items-baseline gap-3 pt-1">
          <p className="font-mono text-2xl sm:text-3xl font-medium text-ink-primary">
            {formatInr(effectivePrice)}
          </p>
          <span className="rounded-full border border-accent-gold-border bg-accent-gold-muted px-2.5 py-0.5 text-[11px] font-medium text-accent-gold">
            Demo Availability
          </span>
        </div>

        <p className="text-xs text-ink-muted">
          Illustrative demonstration price · GST invoicing &amp; live stock
          confirmed with merchant / Sunsky sync in Phase 2.
        </p>
      </div>

      <p className="text-sm sm:text-base leading-relaxed text-ink-secondary">
        {product.description}
      </p>

      {/* Highlights */}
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

      {/* Variants */}
      {variants.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary">
            Configuration
          </p>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const active = selectedVariant?.id === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "border-accent-gold bg-accent-gold-muted text-accent-gold"
                      : "border-border-strong bg-bg-charcoal text-ink-secondary hover:border-accent-gold-border hover:text-ink-primary"
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity + Add to Cart + Wishlist */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex h-11 items-center rounded-lg border border-border-strong bg-bg-charcoal"
            aria-label="Quantity selector"
          >
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-full w-10 items-center justify-center text-ink-secondary hover:text-ink-primary"
            >
              <Minus size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
            <span className="w-10 text-center font-mono text-sm text-ink-primary">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Increase quantity"
              className="flex h-full w-10 items-center justify-center text-ink-secondary hover:text-ink-primary"
            >
              <Plus size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 min-w-[180px] inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-6 text-xs font-semibold uppercase tracking-[0.15em] text-bg-primary transition-colors hover:bg-accent-gold-hover"
          >
            {addedFeedback ? (
              <>
                <Check size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Add to Bag</span>
              </>
            )}
          </button>

          <WishlistButton
            productId={product.id}
            productName={product.name}
            showLabel
            className="h-11 rounded-lg border px-4"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={BRAND_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-bg-charcoal px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-primary hover:border-accent-gold-border hover:text-accent-gold transition-colors"
          >
            <MessageCircle size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>WhatsApp Inquiry</span>
          </a>

          {addedFeedback && (
            <Link
              href="/cart"
              className="text-xs font-medium uppercase tracking-[0.14em] text-accent-gold underline underline-offset-4"
            >
              View Bag →
            </Link>
          )}
        </div>
      </div>

      {/* Demo Delivery PIN-Code Checker */}
      <form
        onSubmit={handlePinCheck}
        className="rounded-xl border border-border-subtle bg-bg-charcoal p-4 space-y-2.5"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-ink-primary">
          <MapPin size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} className="text-accent-gold" aria-hidden="true" />
          <span>Check Delivery Serviceability (Demo)</span>
        </div>

        <div className="flex items-center gap-2">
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
            placeholder="Enter 6-digit PIN (e.g. 201304)"
            className="h-9 flex-1 rounded-lg border border-border-strong bg-bg-primary px-3 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-gold focus:outline-none"
          />
          <button
            type="submit"
            className="h-9 rounded-lg border border-border-strong bg-bg-elevated px-4 text-xs font-medium text-accent-gold hover:border-accent-gold-border transition-colors"
          >
            Check
          </button>
        </div>

        {pinMessage && (
          <p className="text-xs text-ink-secondary leading-relaxed" role="status">
            {pinMessage}
          </p>
        )}
      </form>
    </div>
  );
}

