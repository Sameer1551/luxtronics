import { CheckCircle2, FileText, RefreshCw, Truck } from "lucide-react";
import { TRUST_STRIP_ITEMS } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";

const TRUST_ICONS = [CheckCircle2, Truck, RefreshCw, FileText] as const;

export function TrustStrip() {
  return (
    <section
      aria-label="Luxtronics Service Assurances"
      className="border-b border-border-subtle bg-bg-charcoal"
    >
      <div className="lux-container py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {TRUST_STRIP_ITEMS.map((item, idx) => {
            const Icon = TRUST_ICONS[idx % TRUST_ICONS.length];
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-lg border border-border-subtle/70 bg-bg-primary/50 px-4 py-3"
              >
                <Icon
                  size={ICON_DEFAULTS.sizeMd}
                  strokeWidth={ICON_DEFAULTS.strokeWidth}
                  className="mt-0.5 shrink-0 text-accent-gold"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.1em] text-ink-primary">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">{item.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

