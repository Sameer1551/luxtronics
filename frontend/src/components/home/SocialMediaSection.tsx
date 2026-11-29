import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SOCIAL_CHANNELS } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";

export function SocialMediaSection() {
  return (
    <section
      aria-labelledby="social-heading"
      className="border-b border-border-subtle bg-bg-charcoal py-14 lg:py-20"
    >
      <div className="lux-container space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              The Signal · Official Media
            </p>
            <h2
              id="social-heading"
              className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary"
            >
              Connect With Luxtronics
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary max-w-xl">
              Explore product reels, rugged teardowns, unboxing demonstrations,
              and official launch updates.
            </p>
          </div>

          <Link
            href="/connect"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-accent-gold hover:text-accent-gold-hover transition-colors"
          >
            <span>Explore Social Media Hub</span>
            <ArrowRight size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SOCIAL_CHANNELS.map((channel) => (
            <Link
              key={channel.platform}
              href={channel.href}
              className="group flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-elevated p-5 transition-colors hover:border-accent-gold-border"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono text-accent-gold">
                  <span>{channel.index}</span>
                  <span className="text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                    {channel.eyebrow}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-ink-primary group-hover:text-accent-gold transition-colors">
                  {channel.platform}
                </h3>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {channel.description}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-ink-muted group-hover:text-accent-gold transition-colors">
                <span>Channel Guide</span>
                <ArrowRight
                  size={13}
                  strokeWidth={ICON_DEFAULTS.strokeWidth}
                  className="transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

