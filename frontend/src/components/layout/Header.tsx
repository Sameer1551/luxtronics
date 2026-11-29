"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import { BRAND_INFO, PRIMARY_NAV } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useStore } from "@/components/providers/StoreProvider";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount, wishlistCount } = useStore();

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-bg-primary/92 backdrop-blur-md">
      <div className="lux-container flex h-16 lg:h-[76px] items-center justify-between gap-4">
        {/* Original Brand Logo + Tagline */}
        <Link
          href="/"
          className="flex items-center gap-3 shrink-0 group"
          aria-label="Luxtronics Home"
        >
          <Image
            src={BRAND_INFO.logoSrc}
            alt="Luxtronics"
            width={28}
            height={28}
            priority
            className="h-7 w-7 object-contain select-none"
          />
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg sm:text-xl font-semibold tracking-[0.14em] text-ink-primary group-hover:text-accent-gold transition-colors">
              {BRAND_INFO.name}
            </span>
            <span className="text-[9px] tracking-[0.26em] text-ink-muted mt-0.5">
              {BRAND_INFO.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Primary Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
          {PRIMARY_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary hover:text-ink-primary transition-colors"
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="rounded border border-accent-gold-border bg-accent-gold-muted px-1.5 py-0.5 text-[10px] tracking-wider text-accent-gold">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Desktop Utility Controls */}
        <div className="hidden lg:flex items-center gap-5">
          <div
            className="flex items-center gap-2 border-r border-border-subtle pr-4 text-xs text-ink-secondary"
            aria-label="Region and currency"
          >
            <Image
              src={BRAND_INFO.flagSrc}
              alt="India"
              width={18}
              height={13}
              className="h-[13px] w-[18px] object-cover rounded-[2px]"
            />
            <span className="font-mono text-[11px] text-ink-primary">INR</span>
            <span className="text-ink-muted">·</span>
            <span>English</span>
          </div>

          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-ink-primary transition-colors"
          >
            <User size={ICON_DEFAULTS.sizeSm} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>Account</span>
          </Link>

          <Link
            href="/wishlist"
            className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-ink-primary transition-colors"
          >
            <Heart size={ICON_DEFAULTS.sizeSm} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}</span>
          </Link>

          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-bg-charcoal px-3.5 py-1.5 text-xs font-medium text-ink-primary hover:border-accent-gold-border hover:text-accent-gold transition-colors"
          >
            <ShoppingBag size={ICON_DEFAULTS.sizeSm} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>Bag ({cartCount})</span>
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-3">
          <Link
            href="/cart"
            aria-label="Shopping Bag"
            className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-bg-charcoal px-3 py-1.5 text-xs text-ink-primary"
          >
            <ShoppingBag size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>{cartCount}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-bg-charcoal text-ink-primary hover:border-accent-gold-border"
          >
            {mobileOpen ? (
              <X size={18} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            ) : (
              <Menu size={18} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-border-subtle bg-bg-charcoal"
        >
          <nav aria-label="Mobile Navigation" className="lux-container py-5 space-y-1">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-ink-primary hover:bg-bg-elevated"
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="rounded border border-accent-gold-border bg-accent-gold-muted px-2 py-0.5 text-[10px] text-accent-gold">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border-subtle pt-4">
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 rounded-lg border border-border-subtle bg-bg-primary py-2.5 text-xs text-ink-secondary hover:text-ink-primary"
              >
                <User size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Account</span>
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 rounded-lg border border-border-subtle bg-bg-primary py-2.5 text-xs text-ink-secondary hover:text-ink-primary"
              >
                <Heart size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                <span>Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}</span>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

