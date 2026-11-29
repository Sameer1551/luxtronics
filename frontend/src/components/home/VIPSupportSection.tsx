import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { BRAND_INFO } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";

export function VIPSupportSection() {
  return (
    <section
      aria-labelledby="vip-support-heading"
      className="bg-bg-primary py-14 lg:py-20"
    >
      <div className="lux-container">
        <div className="rounded-2xl border border-accent-gold-border/60 bg-bg-charcoal px-6 py-10 sm:px-10 lg:px-14 lg:py-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              Direct Client Advisory &amp; VIP Support
            </p>
            <h2
              id="vip-support-heading"
              className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary"
            >
              Have Questions About a Device or Bulk Sourcing?
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              Speak directly with our technical advisors in Noida for device
              specifications, corporate quotations, and doorstep delivery
              arrangements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <a
              href={BRAND_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary transition-colors hover:bg-accent-gold-hover"
            >
              <MessageCircle
                size={16}
                strokeWidth={ICON_DEFAULTS.strokeWidth}
                aria-hidden="true"
              />
              <span>WhatsApp Advisory</span>
            </a>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-bg-elevated px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-ink-primary transition-colors hover:border-accent-gold-border hover:text-accent-gold"
            >
              <span>Contact Support Desk</span>
              <ArrowRight
                size={15}
                strokeWidth={ICON_DEFAULTS.strokeWidth}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

