import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MASTER_DEMONSTRATIONS } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductImage } from "@/components/ui/ProductImage";
import { PriceText } from "@/components/ui/PriceText";

export function MasterDemonstrations() {
  return (
    <section
      aria-labelledby="demonstrations-heading"
      className="border-b border-border-subtle bg-bg-charcoal py-8 lg:py-10"
    >
      <div className="lux-container space-y-6 lg:space-y-7">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
            Tested in the field
          </p>
          <h2
            id="demonstrations-heading"
            className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary"
          >
            Three Master Demonstrations
          </h2>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            Manufacturer-engineered projector optics, modular magnetic ecosystems,
            job-site endurance, and studio-grade acoustics.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 xl:gap-6">
          {MASTER_DEMONSTRATIONS.map((demo) => (
            <article
              key={demo.index}
              className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-elevated p-5 transition-colors hover:border-accent-gold-border"
            >
              <div className="space-y-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border-subtle bg-bg-primary">
                  <ProductImage
                    src={demo.image}
                    alt={demo.productName}
                    width={600}
                    height={450}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                    <span className="truncate rounded-full border border-border-strong bg-bg-primary/90 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-accent-gold">
                      {demo.index} — {demo.category}
                    </span>
                    <span className="shrink-0 rounded-full border border-border-subtle bg-bg-primary/90 px-2.5 py-1 font-mono text-xs text-ink-primary">
                      <PriceText amountInr={demo.demoPriceInr} />
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-medium leading-snug text-ink-primary">
                    {demo.title}
                  </h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {demo.subtitle}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-2.5 pt-2">
                  {demo.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-lg border border-border-subtle bg-bg-charcoal px-3 py-2"
                    >
                      <dt className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                        {spec.label}
                      </dt>
                      <dd className="mt-0.5 font-mono text-xs font-medium text-ink-primary">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 border-t border-border-subtle pt-4 flex items-center justify-between">
                <span className="text-[11px] text-ink-muted">Demo estimate</span>
                <Link
                  href={`/products/${demo.productSlug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-accent-gold hover:text-accent-gold-hover transition-colors"
                >
                  <span>Explore {demo.productName}</span>
                  <ArrowRight
                    size={14}
                    strokeWidth={ICON_DEFAULTS.strokeWidth}
                    className="transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
