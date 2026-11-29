import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { MARKETPLACE_CHANNELS } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";

const RETAIL_ASSURANCES = [
  "Brand-Sealed Sourcing Standards",
  "Pan-India Dispatch & Eligible COD Options",
  "GST Tax Invoicing for Consumer & Enterprise Orders",
];

export function MarketplaceSection() {
  return (
    <section
      aria-labelledby="marketplaces-heading"
      className="border-b border-border-subtle bg-bg-primary py-8 lg:py-10"
    >
      <div className="lux-container space-y-6 lg:space-y-7">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              Marketplace Channels
            </p>
            <h2
              id="marketplaces-heading"
              className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary"
            >
              Shop Luxtronics On Premier Marketplaces
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Explore our marketplace channels across Indian and international
              ecommerce portals. Direct external store links are pending final
              merchant verification.
            </p>
          </div>

          <ul className="lg:col-span-5 space-y-2 rounded-xl border border-border-subtle bg-bg-charcoal p-4">
            {RETAIL_ASSURANCES.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-xs text-ink-secondary"
              >
                <Check
                  size={14}
                  strokeWidth={ICON_DEFAULTS.strokeWidth}
                  className="shrink-0 text-accent-gold"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MARKETPLACE_CHANNELS.map((channel) => (
            <Link
              key={channel.name}
              href={channel.href}
              className="group flex items-start justify-between gap-4 rounded-xl border border-border-subtle bg-bg-charcoal p-5 transition-colors hover:border-accent-gold-border hover:bg-bg-elevated"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent-gold-border bg-bg-primary font-display text-sm font-semibold text-accent-gold">
                    {channel.code}
                  </span>
                  <div>
                    <h3 className="text-base font-medium text-ink-primary group-hover:text-accent-gold transition-colors">
                      {channel.name}
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                      {channel.index} · {channel.badge}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {channel.summary}
                </p>
              </div>

              <ArrowUpRight
                size={16}
                strokeWidth={ICON_DEFAULTS.strokeWidth}
                className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-gold"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

