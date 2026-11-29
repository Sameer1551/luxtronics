"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ALL_DEMO_PRODUCTS } from "@/data/demoProducts";
import { useStore } from "@/components/providers/StoreProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { ProductImage } from "@/components/ui/ProductImage";

export function RecentlyViewedStrip({ currentProductId }: { currentProductId: number }) {
  const { recentlyViewed, recordRecentlyViewed } = useStore();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    recordRecentlyViewed(currentProductId);
  }, [currentProductId, recordRecentlyViewed]);

  const items = recentlyViewed
    .filter((id) => id !== currentProductId)
    .map((id) => ALL_DEMO_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="recent-heading" className="space-y-5 pt-4">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
          Browsing History
        </p>
        <h2
          id="recent-heading"
          className="font-display text-2xl sm:text-3xl font-medium text-ink-primary"
        >
          Recently Viewed Products
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/products/${item.slug}`}
            className="group rounded-xl border border-border-subtle bg-bg-charcoal p-3 transition-colors hover:border-accent-gold-border"
          >
            <div className="aspect-square overflow-hidden rounded-lg bg-bg-primary border border-border-subtle">
              <ProductImage
                src={item.images[0]}
                alt={item.name}
                width={320}
                height={320}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <p className="mt-2.5 line-clamp-1 text-sm font-medium text-ink-primary group-hover:text-accent-gold">
              {item.name}
            </p>
            <p className="mt-0.5 font-mono text-xs text-ink-secondary">
              {formatPrice(item.sellingPrice)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

