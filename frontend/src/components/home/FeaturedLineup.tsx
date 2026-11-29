import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEMO_LINEUP_PRODUCTS } from "@/data/demoProducts";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductCard } from "@/components/ui/ProductCard";

export function FeaturedLineup() {
  return (
    <section
      id="the-lineup"
      aria-labelledby="lineup-heading"
      className="border-b border-border-subtle bg-bg-primary py-14 lg:py-20"
    >
      <div className="lux-container space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              The Lineup
            </p>
            <h2
              id="lineup-heading"
              className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary"
            >
              Three ways to be unbreakable
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-accent-gold hover:text-accent-gold-hover transition-colors"
          >
            <span>View all products</span>
            <ArrowRight size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_LINEUP_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} variant="featured" />
          ))}
        </div>
      </div>
    </section>
  );
}

