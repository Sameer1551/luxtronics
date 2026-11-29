import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { DEMO_FLAGSHIP_PHONES } from "@/data/demoProducts";
import { HERO_CONTENT } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { ProductImage } from "@/components/ui/ProductImage";
import { PriceText } from "@/components/ui/PriceText";

export function HeroSection() {
  const leadDevice = DEMO_FLAGSHIP_PHONES[0];
  const secondaryDevices = DEMO_FLAGSHIP_PHONES.slice(1, 3);

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-border-subtle bg-bg-primary py-8 sm:py-10 lg:py-12"
    >
      {/* Subtle ambient studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[420px] rounded-full bg-accent-gold/10 blur-[120px]"
      />

      <div className="lux-container relative grid gap-10 lg:grid-cols-12 lg:items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-gold-border bg-bg-charcoal px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-accent-gold">
            <ShieldCheck
              size={14}
              strokeWidth={ICON_DEFAULTS.strokeWidth}
              aria-hidden="true"
            />
            <span>{HERO_CONTENT.eyebrow}</span>
          </div>

          <h1
            id="hero-heading"
            className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium leading-[1.08] tracking-tight text-ink-primary"
          >
            {HERO_CONTENT.headline}
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-ink-secondary max-w-xl">
            {HERO_CONTENT.description}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href={HERO_CONTENT.primaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg border border-accent-gold bg-accent-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-bg-primary transition-colors hover:bg-accent-gold-hover"
            >
              <span>{HERO_CONTENT.primaryCta.label}</span>
              <ArrowRight size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </Link>

            <Link
              href={HERO_CONTENT.secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-bg-charcoal px-5 py-3 text-xs font-medium uppercase tracking-[0.15em] text-ink-primary transition-colors hover:border-accent-gold-border hover:text-accent-gold"
            >
              <span>{HERO_CONTENT.secondaryCta.label}</span>
            </Link>
          </div>

          {/* 3 Rugged Series Quick Index */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border-subtle">
            {DEMO_FLAGSHIP_PHONES.map((device, index) => (
              <Link
                key={device.slug}
                href={`/products/${device.slug}`}
                className="group rounded-lg border border-border-subtle bg-bg-charcoal/80 p-3 transition-colors hover:border-accent-gold-border hover:bg-bg-elevated"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-accent-gold">
                  <span>0{index + 1}</span>
                  <ArrowRight
                    size={13}
                    strokeWidth={ICON_DEFAULTS.strokeWidth}
                    className="opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-sm font-medium text-ink-primary group-hover:text-accent-gold transition-colors">
                  {device.name}
                </p>
                <p className="text-xs text-ink-muted">
                  {device.badge?.split("·")[1]?.trim() ?? device.category}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Right Studio Showcase Column */}
        <div className="lg:col-span-6 grid gap-4 sm:grid-cols-12">
          {/* Lead Flagship Pedestal */}
          <Link
            href={`/products/${leadDevice.slug}`}
            className="group sm:col-span-7 flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-charcoal p-4 transition-colors hover:border-accent-gold-border"
          >
            <div className="relative aspect-[4/4] w-full overflow-hidden rounded-xl bg-bg-primary border border-border-subtle">
              <ProductImage
                src={leadDevice.images[0]}
                alt={leadDevice.name}
                width={600}
                height={600}
                priority
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute left-3 top-3 rounded-full border border-accent-gold-border bg-bg-primary/90 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-accent-gold">
                01 · Flagship
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-medium text-ink-primary group-hover:text-accent-gold transition-colors">
                  {leadDevice.name}
                </h2>
                <p className="text-xs text-ink-muted">220 lm Projector · Dimensity 8200</p>
              </div>
              <span className="font-mono text-sm text-ink-primary">
                <PriceText amountInr={leadDevice.sellingPrice} />
              </span>
            </div>
          </Link>

          {/* Secondary Rugged Pair */}
          <div className="sm:col-span-5 grid gap-4">
            {secondaryDevices.map((device, idx) => (
              <Link
                key={device.slug}
                href={`/products/${device.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-charcoal p-3.5 transition-colors hover:border-accent-gold-border"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-bg-primary border border-border-subtle">
                  <ProductImage
                    src={device.images[0]}
                    alt={device.name}
                    width={600}
                    height={600}
                    priority
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-border-strong bg-bg-primary/90 px-2 py-0.5 text-[10px] font-mono text-accent-gold">
                    0{idx + 2}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-medium text-ink-primary group-hover:text-accent-gold transition-colors">
                      {device.name}
                    </h2>
                    <p className="truncate text-[11px] text-ink-muted">
                      {device.specs?.[0]?.value ?? device.category}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-ink-primary">
                    <PriceText amountInr={device.sellingPrice} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

