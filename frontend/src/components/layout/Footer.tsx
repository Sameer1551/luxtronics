import Image from "next/image";
import Link from "next/link";
import { ArrowUp, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { BRAND_INFO, FOOTER_COLUMNS } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { NewsletterForm } from "@/components/layout/NewsletterForm";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border-subtle bg-bg-primary text-ink-secondary">
      {/* Subtle Top Hairline Gold Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-gold/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[540px] -translate-x-1/2 rounded-full bg-accent-gold/[0.04] blur-[90px]"
      />

      <div className="lux-container relative pt-14 pb-10 lg:pt-20 lg:pb-12">
        {/* Editorial Statement Band */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-border-subtle pb-10 lg:pb-12">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-medium tracking-wide text-accent-gold">
              The Electronics Edit
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2rem] font-medium leading-tight tracking-tight text-ink-primary">
              Hardware selected for demanding work and connected living.
            </h2>
          </div>

          <a
            href="#main-content"
            className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-border-strong bg-bg-charcoal px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-gold-border hover:text-accent-gold"
          >
            <span>Back to top</span>
            <ArrowUp size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </a>
        </div>

        {/* Main Footer Grid */}
        <div className="grid gap-12 py-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand & Direct Contact Column */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-charcoal transition-colors group-hover:border-accent-gold-border">
                <Image
                  src={BRAND_INFO.logoSrc}
                  alt="Luxtronics"
                  width={24}
                  height={24}
                  className="h-6 w-6 object-contain"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display text-xl font-semibold tracking-[0.14em] text-ink-primary group-hover:text-accent-gold transition-colors">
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

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5 text-ink-muted">
                <MapPin
                  size={15}
                  strokeWidth={ICON_DEFAULTS.strokeWidth}
                  className="mt-0.5 shrink-0 text-accent-gold"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{BRAND_INFO.address}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={BRAND_INFO.phonePrimaryHref}
                  className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-charcoal px-3 py-2 text-xs text-ink-secondary transition-colors hover:border-accent-gold-border hover:text-ink-primary"
                >
                  <Phone
                    size={13}
                    strokeWidth={ICON_DEFAULTS.strokeWidth}
                    className="text-accent-gold"
                    aria-hidden="true"
                  />
                  <span className="font-mono">{BRAND_INFO.phonePrimary}</span>
                </a>

                <a
                  href={BRAND_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-charcoal px-3 py-2 text-xs text-ink-secondary transition-colors hover:border-accent-gold-border hover:text-accent-gold"
                >
                  <MessageCircle
                    size={13}
                    strokeWidth={ICON_DEFAULTS.strokeWidth}
                    className="text-accent-gold"
                    aria-hidden="true"
                  />
                  <span>WhatsApp Desk</span>
                </a>
              </div>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:col-span-5">
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-ink-primary mb-4">
                Shop
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_COLUMNS.shop.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-ink-secondary transition-colors hover:text-ink-primary"
                    >
                      <span className="h-px w-0 bg-accent-gold transition-all duration-200 group-hover:w-2.5" />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wide text-ink-primary mb-4">
                Marketplaces
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_COLUMNS.marketplaces.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-ink-secondary transition-colors hover:text-ink-primary"
                    >
                      <span className="h-px w-0 bg-accent-gold transition-all duration-200 group-hover:w-2.5" />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold tracking-wide text-ink-primary mb-4">
                Customer Care
              </h3>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_COLUMNS.customerCare.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-ink-secondary transition-colors hover:text-ink-primary"
                    >
                      <span className="h-px w-0 bg-accent-gold transition-all duration-200 group-hover:w-2.5" />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter Card */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-border-subtle bg-bg-charcoal/80 p-5 space-y-4">
              <div className="space-y-1.5">
                <h3 className="text-sm font-medium text-ink-primary">
                  Stay in the loop
                </h3>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Receive curated rugged launches, technical guides, and new stock notifications.
                </p>
              </div>
              <NewsletterForm />
            </div>
          </div>
        </div>

        {/* Bottom Legal & Assurance Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-t border-border-subtle pt-6 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-4">
            <p>{BRAND_INFO.copyright}</p>
            <span className="hidden sm:inline-block h-3 w-px bg-border-subtle" aria-hidden="true" />
            <div className="inline-flex items-center gap-1.5 text-ink-secondary">
              <Image
                src={BRAND_INFO.flagSrc}
                alt="India"
                width={15}
                height={11}
                className="h-[11px] w-[15px] object-cover rounded-[2px]"
              />
              <span>India (INR)</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={13} strokeWidth={ICON_DEFAULTS.strokeWidth} className="text-accent-gold" aria-hidden="true" />
              <span>GST Invoicing</span>
            </span>
            <span>Pan-India Dispatch</span>
            <span>7-Day Replacement Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
