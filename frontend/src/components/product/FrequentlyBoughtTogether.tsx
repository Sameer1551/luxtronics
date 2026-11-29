"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { formatInr } from "@/data/demoProducts";
import type { Product } from "@/types/product";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductImage } from "@/components/ui/ProductImage";

interface FrequentlyBoughtTogetherProps {
  currentProduct: Product;
  companions: Product[];
}

export function FrequentlyBoughtTogether({
  currentProduct,
  companions,
}: FrequentlyBoughtTogetherProps) {
  const { addToCart } = useStore();
  const [bundleAdded, setBundleAdded] = useState(false);

  if (companions.length === 0) return null;

  const bundleItems = [currentProduct, ...companions];
  const bundleTotal = bundleItems.reduce(
    (sum, item) => sum + item.sellingPrice,
    0
  );

  const handleAddBundle = () => {
    bundleItems.forEach((item) => addToCart(item, 1));
    setBundleAdded(true);
    setTimeout(() => setBundleAdded(false), 2500);
  };

  return (
    <section
      aria-labelledby="fbt-heading"
      className="rounded-2xl border border-border-subtle bg-bg-charcoal p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
            Curated Pairing
          </p>
          <h2
            id="fbt-heading"
            className="font-display text-2xl sm:text-3xl font-medium text-ink-primary"
          >
            Frequently Bought Together
          </h2>
        </div>
        <span className="text-xs text-ink-muted">Demo bundle estimate</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8 flex flex-wrap items-center gap-3 sm:gap-4">
          {bundleItems.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-3 sm:gap-4">
              {idx > 0 && (
                <Plus
                  size={16}
                  strokeWidth={ICON_DEFAULTS.strokeWidth}
                  className="text-accent-gold shrink-0"
                  aria-hidden="true"
                />
              )}
              <Link
                href={`/products/${item.slug}`}
                className="group w-36 sm:w-44 rounded-xl border border-border-subtle bg-bg-elevated p-3 transition-colors hover:border-accent-gold-border"
              >
                <div className="aspect-square overflow-hidden rounded-lg bg-bg-primary border border-border-subtle">
                  <ProductImage
                    src={item.images[0]}
                    alt={item.name}
                    width={240}
                    height={240}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2 line-clamp-1 text-xs font-medium text-ink-primary group-hover:text-accent-gold">
                  {item.name}
                </p>
                <p className="mt-0.5 font-mono text-xs text-ink-secondary">
                  {formatInr(item.sellingPrice)}
                </p>
              </Link>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 rounded-xl border border-border-subtle bg-bg-primary p-5 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">
              Combined Demo Total ({bundleItems.length} items)
            </p>
            <p className="mt-1 font-mono text-2xl font-medium text-ink-primary">
              {formatInr(bundleTotal)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddBundle}
            className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary hover:bg-accent-gold-hover transition-colors"
          >
            {bundleAdded ? (
              <>
                <Check size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Bundle Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Add All {bundleItems.length} to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

