import { Headphones, MapPin, PackageCheck, RotateCcw } from "lucide-react";
import { LUXTRONICS_STANDARD_PILLARS } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";

const PILLAR_ICONS = [PackageCheck, RotateCcw, MapPin, Headphones] as const;

export function LuxtronicsStandard() {
  return (
    <section
      aria-labelledby="standard-heading"
      className="border-b border-border-subtle bg-bg-charcoal py-8 lg:py-10"
    >
      <div className="lux-container space-y-6 lg:space-y-7">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
            The Luxtronics Standard
          </p>
          <h2
            id="standard-heading"
            className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary"
          >
            Engineered for Confidence. Delivered with Care.
          </h2>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            Structured fulfillment, transparent order tracking, and direct
            hardware advisory across every order.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LUXTRONICS_STANDARD_PILLARS.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <article
                key={pillar.index}
                className="flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-elevated p-5 transition-colors hover:border-accent-gold-border"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-accent-gold">
                      {pillar.index}
                    </span>
                    <Icon
                      size={ICON_DEFAULTS.sizeMd}
                      strokeWidth={ICON_DEFAULTS.strokeWidth}
                      className="text-accent-gold"
                      aria-hidden="true"
                    />
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                      {pillar.eyebrow}
                    </p>
                    <h3 className="mt-1 text-lg font-medium text-ink-primary">
                      {pillar.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-border-subtle pt-3">
                  <span className="inline-block rounded-full border border-border-strong bg-bg-charcoal px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-ink-secondary">
                    {pillar.tag}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

