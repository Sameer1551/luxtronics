"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/product";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useStore } from "@/components/providers/StoreProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";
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
  const { formatPrice } = useCurrency();
  const [selectedIds, setSelectedIds] = useState<number[]>(() => [
    currentProduct.id,
    ...companions.map((c) => c.id),
  ]);
  const [bundleAdded, setBundleAdded] = useState(false);

  if (companions.length === 0) return null;

  const bundleItems = [currentProduct, ...companions];
  const activeItems = bundleItems.filter((item) =>
    selectedIds.includes(item.id)
  );
  const bundleTotal = activeItems.reduce(
    (sum, item) => sum + item.sellingPrice,
    0
  );

  const toggleItem = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddBundle = () => {
    if (activeItems.length === 0) return;
    activeItems.forEach((item) => addToCart(item, 1));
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
            Curated Pairing · Carousel B
          </p>
          <h2
            id="fbt-heading"
            className="font-display text-2xl sm:text-3xl font-medium text-ink-primary"
          >
            Frequently Bought Together
          </h2>
        </div>
        <span className="text-xs text-ink-muted">
          Select items for combined demonstration estimate
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8 flex items-center gap-3 overflow-x-auto pb-2">
          {bundleItems.map((item, idx) => {
            const checked = selectedIds.includes(item.id);
            return (
              <div key={item.id} className="flex items-center gap-3 shrink-0">
                {idx > 0 && (
                  <Plus
                    size={16}
                    strokeWidth={ICON_DEFAULTS.strokeWidth}
                    className="text-accent-gold shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div
                  className={`w-40 sm:w-44 rounded-xl border p-3 transition-colors ${
                    checked
                      ? "border-accent-gold-border bg-bg-elevated"
                      : "border-border-subtle bg-bg-primary/50 opacity-60"
                  }`}
                >
                  <label className="mb-2 flex items-center gap-2 text-[11px] text-ink-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(item.id)}
                      className="accent-[#c8a96a]"
                    />
                    <span>{idx === 0 ? "This item" : "Include"}</span>
                  </label>
                  <Link
                    href={`/products/${item.slug}`}
                    className="block aspect-square overflow-hidden rounded-lg bg-bg-primary border border-border-subtle"
                  >
                    <ProductImage
                      src={item.images[0]}
                      alt={item.name}
                      width={240}
                      height={240}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <p className="mt-2 line-clamp-1 text-xs font-medium text-ink-primary">
                    <Link href={`/products/${item.slug}`}>{item.name}</Link>
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-ink-secondary">
                    {formatPrice(item.sellingPrice)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4 rounded-xl border border-border-subtle bg-bg-primary p-5 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">
              Combined Demo Total ({activeItems.length} selected)
            </p>
            <p className="mt-1 font-mono text-2xl font-medium text-ink-primary">
              {formatPrice(bundleTotal)}
            </p>
          </div>

          <button
            type="button"
            disabled={activeItems.length === 0}
            onClick={handleAddBundle}
            className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary hover:bg-accent-gold-hover transition-colors disabled:opacity-40"
          >
            {bundleAdded ? (
              <>
                <Check size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Added {activeItems.length} Items to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Add Selected to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
