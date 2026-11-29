import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/types/product";
import { formatInr } from "@/data/demoProducts";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductImage } from "@/components/ui/ProductImage";
import { WishlistButton } from "@/components/ui/WishlistButton";

interface ProductCardProps {
  product: Product;
  variant?: "featured" | "compact";
  priorityImage?: boolean;
}

export function ProductCard({
  product,
  variant = "compact",
  priorityImage = false,
}: ProductCardProps) {
  const isFeatured = variant === "featured";

  return (
    <article className="group flex flex-col rounded-xl border border-border-subtle bg-bg-charcoal transition-colors duration-300 hover:border-accent-gold-border hover:bg-bg-elevated overflow-hidden">
      <div className="relative aspect-square w-full overflow-hidden bg-bg-primary border-b border-border-subtle">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            width={600}
            height={600}
            priority={priorityImage}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        {product.badge && (
          <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-accent-gold-border bg-bg-primary/90 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-accent-gold backdrop-blur-sm">
            {product.badge}
          </span>
        )}
        <WishlistButton
          productId={product.id}
          productName={product.name}
          className="absolute right-3 top-3 h-8 w-8 rounded-full border backdrop-blur-sm"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              {product.category}
            </span>
            {product.isDemo && (
              <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                Demo Item
              </span>
            )}
          </div>

          <h3 className="font-medium text-ink-primary leading-snug text-base line-clamp-2 min-h-[2.75rem] group-hover:text-accent-gold transition-colors">
            <Link href={`/products/${product.slug}`}>{product.name}</Link>
          </h3>

          {isFeatured && product.highlights && product.highlights.length > 0 && (
            <ul className="space-y-1 pt-1 text-xs text-ink-secondary">
              {product.highlights.slice(0, 3).map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent-gold"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4">
          <div>
            <p className="font-mono text-base font-medium text-ink-primary">
              {formatInr(product.sellingPrice)}
            </p>
            <p className="text-[11px] text-ink-muted">Demo estimate · Incl. GST</p>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-accent-gold transition-colors hover:text-accent-gold-hover"
          >
            <span>{isFeatured ? "Details" : "View"}</span>
            <ArrowRight
              size={ICON_DEFAULTS.sizeSm}
              strokeWidth={ICON_DEFAULTS.strokeWidth}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

