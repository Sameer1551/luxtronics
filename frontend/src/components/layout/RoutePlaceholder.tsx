import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { BRAND_INFO } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";

interface RoutePlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function RoutePlaceholder({
  eyebrow,
  title,
  description,
}: RoutePlaceholderProps) {
  return (
    <main id="main-content" className="flex-1 bg-bg-primary py-16 lg:py-24">
      <div className="lux-container max-w-2xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-ink-secondary hover:text-accent-gold transition-colors"
        >
          <ArrowLeft size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          <span>Back to Homepage</span>
        </Link>

        <div className="rounded-2xl border border-border-subtle bg-bg-charcoal p-8 space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
            {eyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink-primary">
            {title}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-ink-secondary">
            {description}
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="rounded-lg border border-accent-gold bg-accent-gold px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary hover:bg-accent-gold-hover transition-colors"
            >
              Browse Catalogue
            </Link>
            <a
              href={BRAND_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-bg-elevated px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-primary hover:border-accent-gold-border hover:text-accent-gold transition-colors"
            >
              <MessageCircle size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              <span>WhatsApp Support</span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

