import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEMO_INVENTORY_PRODUCTS } from "@/data/demoProducts";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductCard } from "@/components/ui/ProductCard";

export function FeaturedInventory() {
  const inventoryItems = DEMO_INVENTORY_PRODUCTS.filter((p) => !p.featured).slice(0, 8);

  return (
    <section
      aria-labelledby="inventory-heading"
      className="border-b border-border-subtle bg-bg-primary py-14 lg:py-20"
    >
      <div className="lux-container space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              From Our Catalogue
            </p>
            <h2
              id="inventory-heading"
              className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary"
            >
              Featured Inventory
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-accent-gold hover:text-accent-gold-hover transition-colors"
          >
            <span>Explore full inventory</span>
            <ArrowRight size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 xl:gap-6">
          {inventoryItems.map((product) => (
            <ProductCard key={product.id} product={product} variant="compact" />
          ))}
        </div>
      </div>
    </section>
  );
}

