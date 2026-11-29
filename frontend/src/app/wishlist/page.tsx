"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { ALL_DEMO_PRODUCTS, formatInr } from "@/data/demoProducts";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductImage } from "@/components/ui/ProductImage";
import { WishlistButton } from "@/components/ui/WishlistButton";

export default function WishlistPage() {
  const { wishlist, addToCart } = useStore();

  const savedProducts = ALL_DEMO_PRODUCTS.filter((p) =>
    wishlist.includes(p.id)
  );

  return (
    <main id="main-content" className="flex-1 bg-bg-primary py-12 lg:py-16">
      <div className="lux-container space-y-8">
        <div className="space-y-1.5 border-b border-border-subtle pb-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
            Saved Hardware
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink-primary">
            Your Wishlist ({savedProducts.length})
          </h1>
        </div>

        {savedProducts.length === 0 ? (
          <div className="rounded-2xl border border-border-subtle bg-bg-charcoal px-6 py-16 text-center space-y-4">
            <Heart
              size={36}
              strokeWidth={ICON_DEFAULTS.strokeWidth}
              className="mx-auto text-accent-gold"
              aria-hidden="true"
            />
            <h2 className="font-display text-2xl font-medium text-ink-primary">
              No saved hardware yet
            </h2>
            <p className="text-sm text-ink-secondary max-w-md mx-auto">
              Tap the heart icon on any product card or product page to save
              items here for comparison.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center rounded-lg border border-accent-gold bg-accent-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary hover:bg-accent-gold-hover transition-colors"
            >
              Explore Catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {savedProducts.map((product) => (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-charcoal overflow-hidden"
              >
                <div className="relative aspect-square bg-bg-primary border-b border-border-subtle">
                  <Link href={`/products/${product.slug}`} className="block h-full w-full">
                    <ProductImage
                      src={product.images[0]}
                      alt={product.name}
                      width={600}
                      height={600}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <WishlistButton
                    productId={product.id}
                    productName={product.name}
                    className="absolute right-3 top-3 h-8 w-8 rounded-full border backdrop-blur-sm"
                  />
                </div>

                <div className="p-5 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                      {product.category}
                    </p>
                    <h2 className="font-medium text-ink-primary line-clamp-2 min-h-[2.75rem]">
                      <Link href={`/products/${product.slug}`}>{product.name}</Link>
                    </h2>
                    <p className="font-mono text-base font-medium text-ink-primary pt-1">
                      {formatInr(product.sellingPrice)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    className="w-full inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-4 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary hover:bg-accent-gold-hover transition-colors"
                  >
                    <ShoppingBag size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                    <span>Move to Bag</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
