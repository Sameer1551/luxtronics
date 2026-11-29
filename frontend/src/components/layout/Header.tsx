"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { BRAND_INFO, PRIMARY_NAV } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { LUXURY_EASE } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { useStore } from "@/components/providers/StoreProvider";

export function Header() {
  const [openForPathname, setOpenForPathname] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { cartCount, wishlistCount } = useStore();
  const mobileOpen = openForPathname === pathname;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenForPathname(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const isNavActive = (href: string) => {
    const baseHref = href.split("?")[0];
    if (baseHref === "/") return pathname === "/";
    return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-accent-gold-border/40 bg-bg-primary/90 backdrop-blur-xl shadow-[0_12px_40px_-18px_rgba(0,0,0,0.85)]"
          : "border-b border-border-subtle bg-bg-primary/80 backdrop-blur-md"
      )}
    >
      {/* Subtle Top Concierge Bar (collapses smoothly on scroll) */}
      <div
        className={cn(
          "hidden lg:block overflow-hidden border-b border-border-subtle/70 bg-bg-charcoal/70 transition-all duration-300",
          scrolled ? "max-h-0 opacity-0 border-b-0" : "max-h-9 opacity-100"
        )}
      >
        <div className="lux-container flex h-8 items-center justify-between text-[11px] text-ink-secondary">
          <p className="tracking-wide">
            Pan-India fulfillment &amp; GST-ready invoicing across curated rugged hardware
          </p>
          <div className="flex items-center gap-5">
            <a
              href={BRAND_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-ink-secondary hover:text-accent-gold transition-colors"
            >
              <span>WhatsApp Advisory</span>
              <ArrowUpRight size={12} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </a>
            <span className="h-3 w-px bg-border-subtle" aria-hidden="true" />
            <div
              className="flex items-center gap-1.5 text-ink-secondary"
              aria-label="Region and currency"
            >
              <Image
                src={BRAND_INFO.flagSrc}
                alt="India"
                width={15}
                height={11}
                className="h-[11px] w-[15px] object-cover rounded-[2px]"
              />
              <span className="font-mono text-[10px] text-ink-primary">INR</span>
              <span className="text-ink-muted">/</span>
              <span>EN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Architectural Navigation Bar */}
      <div className="lux-container flex h-16 lg:h-[72px] items-center justify-between gap-6">
        {/* Brand Identity */}
        <Link
          href="/"
          className="flex items-center gap-3 shrink-0 group focus-visible:rounded-md"
          aria-label="Luxtronics Home"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-charcoal/90 transition-colors duration-300 group-hover:border-accent-gold-border">
            <Image
              src={BRAND_INFO.logoSrc}
              alt="Luxtronics"
              width={24}
              height={24}
              priority
              className="h-6 w-6 object-contain select-none transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl sm:text-[22px] font-semibold tracking-[0.14em] text-ink-primary transition-colors group-hover:text-accent-gold">
              {BRAND_INFO.name}
            </span>
            <span className="text-[9px] tracking-[0.26em] text-ink-muted mt-0.5">
              {BRAND_INFO.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Primary Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-8">
          {PRIMARY_NAV.map((item) => {
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative inline-flex items-center gap-2 py-2 text-[13px] font-medium tracking-wide transition-colors",
                  active
                    ? "text-ink-primary"
                    : "text-ink-secondary hover:text-ink-primary"
                )}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="rounded-full border border-accent-gold-border/70 bg-accent-gold-muted px-2 py-0.5 text-[10px] font-medium tracking-normal text-accent-gold">
                    {item.badge}
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="lux-nav-underline"
                    transition={{ duration: 0.35, ease: LUXURY_EASE }}
                    className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-accent-gold"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Utility Controls */}
        <div className="hidden lg:flex items-center gap-2">
          <Link
            href="/shop"
            aria-label="Search catalogue"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-ink-secondary transition-colors hover:border-border-subtle hover:bg-bg-charcoal hover:text-ink-primary"
          >
            <Search size={ICON_DEFAULTS.sizeSm} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </Link>

          <Link
            href="/account"
            aria-label="Account"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border border-transparent px-3 text-xs font-medium transition-colors hover:border-border-subtle hover:bg-bg-charcoal",
              pathname.startsWith("/account")
                ? "text-accent-gold"
                : "text-ink-secondary hover:text-ink-primary"
            )}
          >
            <User size={ICON_DEFAULTS.sizeSm} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>Account</span>
          </Link>

          <Link
            href="/wishlist"
            aria-label={`Wishlist (${wishlistCount} items)`}
            className={cn(
              "relative inline-flex h-9 items-center gap-1.5 rounded-full border border-transparent px-3 text-xs font-medium transition-colors hover:border-border-subtle hover:bg-bg-charcoal",
              pathname === "/wishlist"
                ? "text-accent-gold"
                : "text-ink-secondary hover:text-ink-primary"
            )}
          >
            <Heart size={ICON_DEFAULTS.sizeSm} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>Wishlist</span>
            {wishlistCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-gold/20 px-1 font-mono text-[10px] tabular-nums text-accent-gold">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="ml-1 inline-flex h-9 items-center gap-2 rounded-full border border-accent-gold-border/60 bg-bg-charcoal/90 px-4 text-xs font-medium text-ink-primary transition-all duration-200 hover:border-accent-gold hover:bg-bg-elevated hover:text-accent-gold"
          >
            <ShoppingBag size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-gold px-1.5 font-mono text-[11px] font-semibold tabular-nums text-bg-primary">
              {cartCount}
            </span>
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2.5">
          <Link
            href="/shop"
            aria-label="Search catalogue"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-bg-charcoal/80 text-ink-secondary hover:text-ink-primary"
          >
            <Search size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          </Link>

          <Link
            href="/cart"
            aria-label={`Shopping Bag (${cartCount} items)`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-accent-gold-border/60 bg-bg-charcoal px-3 text-xs font-medium text-ink-primary"
          >
            <ShoppingBag size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span className="font-mono tabular-nums">{cartCount}</span>
          </Link>

          <button
            type="button"
            onClick={() =>
              setOpenForPathname((prev) => (prev === pathname ? null : pathname))
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-bg-charcoal text-ink-primary transition-colors hover:border-accent-gold-border"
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
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpenForPathname(null)}
              className="fixed inset-x-0 top-16 bottom-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: LUXURY_EASE }}
              className="fixed inset-x-0 top-16 z-50 border-b border-border-strong bg-bg-charcoal/95 backdrop-blur-xl lg:hidden"
            >
              <nav aria-label="Mobile Navigation" className="lux-container py-6 space-y-1.5">
                {PRIMARY_NAV.map((item, idx) => {
                  const active = isNavActive(item.href);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.25,
                        delay: 0.04 * idx,
                        ease: LUXURY_EASE,
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setOpenForPathname(null)}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                          active
                            ? "border border-accent-gold-border/50 bg-bg-elevated text-accent-gold"
                            : "text-ink-primary hover:bg-bg-elevated"
                        )}
                      >
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className="rounded-full border border-accent-gold-border bg-accent-gold-muted px-2.5 py-0.5 text-[10px] text-accent-gold">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}

                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-border-subtle pt-5">
                  <Link
                    href="/account"
                    onClick={() => setOpenForPathname(null)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-bg-primary/90 py-3 text-xs font-medium text-ink-secondary hover:border-accent-gold-border hover:text-ink-primary transition-colors"
                  >
                    <User size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                    <span>Account</span>
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setOpenForPathname(null)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-bg-primary/90 py-3 text-xs font-medium text-ink-secondary hover:border-accent-gold-border hover:text-ink-primary transition-colors"
                  >
                    <Heart size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                    <span>Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}</span>
                  </Link>
                </div>

                <div className="pt-3 flex items-center justify-between text-[11px] text-ink-muted">
                  <span>Region: India (INR)</span>
                  <a
                    href={BRAND_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-gold hover:underline"
                  >
                    WhatsApp Advisory
                  </a>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
