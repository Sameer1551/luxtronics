import Image from "next/image";
import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND_INFO, FOOTER_COLUMNS } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { NewsletterForm } from "@/components/layout/NewsletterForm";

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-bg-primary text-ink-secondary">
      <div className="lux-container py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Contact Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src={BRAND_INFO.logoSrc}
                alt="Luxtronics"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
              <div className="flex flex-col leading-none">
                <span className="font-display text-lg font-semibold tracking-[0.14em] text-ink-primary">
                  {BRAND_INFO.name}
                </span>
                <span className="text-[9px] tracking-[0.26em] text-ink-muted mt-0.5">
                  {BRAND_INFO.tagline}
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-ink-secondary max-w-sm">
              {BRAND_INFO.mission}
            </p>

            <div className="space-y-2.5 text-xs text-ink-muted">
              <p className="flex items-start gap-2.5">
                <MapPin
                  size={15}
                  strokeWidth={ICON_DEFAULTS.strokeWidth}
                  className="mt-0.5 shrink-0 text-accent-gold"
                  aria-hidden="true"
                />
                <span>{BRAND_INFO.address}</span>
              </p>

              <p className="flex items-center gap-2.5">
                <Phone
                  size={15}
                  strokeWidth={ICON_DEFAULTS.strokeWidth}
                  className="shrink-0 text-accent-gold"
                  aria-hidden="true"
                />
                <a
                  href={BRAND_INFO.phonePrimaryHref}
                  className="hover:text-ink-primary transition-colors"
                >
                  {BRAND_INFO.phonePrimary}
                </a>
              </p>

              <p className="flex items-center gap-2.5">
                <MessageCircle
                  size={15}
                  strokeWidth={ICON_DEFAULTS.strokeWidth}
                  className="shrink-0 text-accent-gold"
                  aria-hidden="true"
                />
                <a
                  href={BRAND_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink-primary transition-colors"
                >
                  {BRAND_INFO.whatsappDisplay} WhatsApp
                </a>
              </p>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:col-span-5">
            <div>
              <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-ink-primary mb-4">
                Shop
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_COLUMNS.shop.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-ink-secondary hover:text-accent-gold transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-ink-primary mb-4">
                Marketplace Guides
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_COLUMNS.marketplaces.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-ink-secondary hover:text-accent-gold transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-ink-primary mb-4">
                Customer Care
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_COLUMNS.customerCare.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-ink-secondary hover:text-accent-gold transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-ink-primary">
              Stay in the loop
            </h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Get product updates, rugged launches, and curated tech picks.
            </p>
            <NewsletterForm />
          </div>
        </div>

        {/* Bottom Legal & Trust Bar */}
        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-border-subtle pt-6 text-xs text-ink-muted">
          <p>{BRAND_INFO.copyright}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>Trusted Shopping</span>
            <span>Reliable Delivery</span>
            <span>Easy Returns</span>
            <span>Dedicated Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

