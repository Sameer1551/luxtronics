"use client";

import Link from "next/link";
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { ALL_DEMO_PRODUCTS } from "@/data/demoProducts";
import { BRAND_INFO } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useStore } from "@/components/providers/StoreProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { ProductImage } from "@/components/ui/ProductImage";

export default function CartPage() {
  const { formatPrice } = useCurrency();
  const {
    cart,
    cartCount,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const resolvedItems = cart
    .map((item) => {
      const product = ALL_DEMO_PRODUCTS.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <main id="main-content" className="flex-1 bg-bg-primary py-12 lg:py-16">
      <div className="lux-container space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-subtle pb-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              Shopping Bag
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink-primary">
              Your Selected Hardware ({cartCount})
            </h1>
          </div>

          {resolvedItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted hover:text-accent-gold transition-colors"
            >
              Clear Bag
            </button>
          )}
        </div>

        {resolvedItems.length === 0 ? (
          <div className="rounded-2xl border border-border-subtle bg-bg-charcoal px-6 py-16 text-center space-y-4">
            <ShoppingBag
              size={36}
              strokeWidth={ICON_DEFAULTS.strokeWidth}
              className="mx-auto text-accent-gold"
              aria-hidden="true"
            />
            <h2 className="font-display text-2xl font-medium text-ink-primary">
              Your shopping bag is empty
            </h2>
            <p className="text-sm text-ink-secondary max-w-md mx-auto">
              Explore our 20-product demonstration catalogue to add rugged
              phones, studio audio, or charging accessories.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center rounded-lg border border-accent-gold bg-accent-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary hover:bg-accent-gold-hover transition-colors"
            >
              Browse Catalogue
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8 space-y-4">
              {resolvedItems.map((entry) => (
                <article
                  key={`${entry.productId}-${entry.variantId ?? "default"}`}
                  className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-border-subtle bg-bg-charcoal p-4 sm:p-5"
                >
                  <Link
                    href={`/products/${entry.product.slug}`}
                    className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-bg-primary"
                  >
                    <ProductImage
                      src={entry.product.images[0]}
                      alt={entry.product.name}
                      width={200}
                      height={200}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                          {entry.product.category}
                        </p>
                        <h2 className="text-base font-medium text-ink-primary hover:text-accent-gold">
                          <Link href={`/products/${entry.product.slug}`}>
                            {entry.product.name}
                          </Link>
                        </h2>
                        {entry.variantLabel && (
                          <p className="text-xs text-ink-secondary">
                            Configuration: {entry.variantLabel}
                          </p>
                        )}
                      </div>

                      <p className="font-mono text-base font-medium text-ink-primary shrink-0">
                        {formatPrice(entry.unitPrice * entry.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-border-subtle pt-3">
                      <div className="inline-flex h-9 items-center rounded-lg border border-border-strong bg-bg-primary">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              entry.productId,
                              entry.quantity - 1,
                              entry.variantId
                            )
                          }
                          aria-label={`Decrease quantity of ${entry.product.name}`}
                          className="flex h-full w-8 items-center justify-center text-ink-secondary hover:text-ink-primary"
                        >
                          <Minus size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs text-ink-primary">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              entry.productId,
                              entry.quantity + 1,
                              entry.variantId
                            )
                          }
                          aria-label={`Increase quantity of ${entry.product.name}`}
                          className="flex h-full w-8 items-center justify-center text-ink-secondary hover:text-ink-primary"
                        >
                          <Plus size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(entry.productId, entry.variantId)
                        }
                        className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-status-error transition-colors"
                      >
                        <Trash2 size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Summary Panel */}
            <aside className="lg:col-span-4 rounded-2xl border border-border-subtle bg-bg-charcoal p-6 space-y-5">
              <h2 className="font-display text-2xl font-medium text-ink-primary">
                Order Summary
              </h2>

              <div className="space-y-2.5 border-t border-b border-border-subtle py-4 text-sm">
                <div className="flex items-center justify-between text-ink-secondary">
                  <span>Demo Subtotal ({cartCount} items)</span>
                  <span className="font-mono text-ink-primary">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-ink-secondary">
                  <span>Shipping</span>
                  <span className="text-xs text-ink-muted">
                    Confirmed at checkout
                  </span>
                </div>
              </div>

              <p className="text-xs text-ink-muted leading-relaxed">
                Demonstration cart persisted in your browser. Real payments and
                backend order creation are not enabled in this milestone.
              </p>

              <a
                href={BRAND_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary hover:bg-accent-gold-hover transition-colors"
              >
                <MessageCircle size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Request Quote on WhatsApp</span>
              </a>

              <Link
                href="/shop"
                className="block w-full text-center text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary hover:text-accent-gold"
              >
                Continue Browsing →
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
