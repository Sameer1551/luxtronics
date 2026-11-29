"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { BRAND_INFO } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { cn } from "@/lib/cn";
import { useStore } from "@/components/providers/StoreProvider";
import { LocationSelector } from "@/components/layout/LocationSelector";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { CategoryDropdown } from "@/components/layout/CategoryDropdown";
import { MobileNavigationDrawer } from "@/components/layout/MobileNavigationDrawer";

const SECONDARY_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "Rugged Smartphones", href: "/shop?category=Rugged%20Smartphones" },
  { label: "Audio Devices", href: "/shop?category=Audio%20Devices" },
  { label: "Smart Wearables", href: "/shop?category=Smart%20Wearables" },
  { label: "Charging Accessories", href: "/shop?category=Charging%20Accessories" },
  { label: "Best Selling", href: "/shop?sort=popular" },
  { label: "New Arrivals", href: "/shop?newArrival=true" },
] as const;

const MORE_LINKS = [
  { label: "Electronics Accessories", href: "/shop?category=Electronics%20Accessories" },
  { label: "Bulk Purchase (IndiaMART)", href: "/marketplaces/indiamart" },
  { label: "Track Order", href: "/account/orders" },
] as const;

export function Header() {
  const [openForPathname, setOpenForPathname] = useState<string | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { cartCount } = useStore();
  const mobileOpen = openForPathname === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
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

  useEffect(() => {
    if (!moreOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [moreOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-shadow duration-300",
        scrolled
          ? "bg-bg-primary/95 backdrop-blur-xl shadow-[0_12px_40px_-18px_rgba(0,0,0,0.85)]"
          : "bg-bg-primary/92 backdrop-blur-md"
      )}
    >
      {/* ROW 1: Primary Header (Brand | Location + Search | Customer Actions) */}
      <div className="border-b border-border-subtle">
        <div className="lux-container flex h-16 lg:h-[78px] items-center justify-between gap-4 lg:gap-6">
          {/* Mobile Left: Hamburger + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                setOpenForPathname((prev) => (prev === pathname ? null : pathname))
              }
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-charcoal text-ink-primary hover:border-accent-gold-border"
            >
              {mobileOpen ? (
                <X size={18} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              ) : (
                <Menu size={18} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              )}
            </button>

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
                  className="h-6 w-6 object-contain select-none"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display text-lg sm:text-[22px] font-semibold tracking-[0.14em] text-ink-primary transition-colors group-hover:text-accent-gold">
                  {BRAND_INFO.name}
                </span>
                <span className="text-[9px] tracking-[0.24em] text-ink-muted mt-0.5">
                  {BRAND_INFO.tagline}
                </span>
              </div>
            </Link>

            <div className="hidden lg:block pl-2 border-l border-border-subtle">
              <LocationSelector />
            </div>
          </div>

          {/* Desktop Centre: Compact Search Bar */}
          <div className="hidden lg:flex flex-1 items-center justify-center max-w-md xl:max-w-lg mx-auto">
            <HeaderSearch />
          </div>

          {/* Desktop Right: Advisory, Account, Language & Bag */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 shrink-0">
            <a
              href={BRAND_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:border-border-subtle hover:bg-bg-charcoal hover:text-accent-gold"
            >
              <MessageCircle size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} className="text-accent-gold" aria-hidden="true" />
              <span className="hidden xl:inline">WhatsApp Advisory</span>
              <span className="xl:hidden">Advisory</span>
            </a>

            <Link
              href="/account"
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-medium transition-colors hover:border-border-subtle hover:bg-bg-charcoal",
                pathname.startsWith("/account")
                  ? "text-accent-gold"
                  : "text-ink-secondary hover:text-ink-primary"
              )}
            >
              <User size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              <span>Account</span>
            </Link>

            <LanguageSelector />
            <ThemeToggle />

            <Link
              href="/cart"
              aria-label={`Shopping Bag (${cartCount} items)`}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-accent-gold-border/70 bg-bg-charcoal px-3.5 text-xs font-medium text-ink-primary transition-colors hover:border-accent-gold hover:text-accent-gold"
            >
              <ShoppingBag size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              <span>Bag</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-gold px-1.5 font-mono text-[11px] font-semibold tabular-nums text-bg-primary">
                {cartCount}
              </span>
            </Link>
          </div>

          {/* Mobile Right: Language, Theme, Search Icon & Bag Icon */}
          <div className="flex lg:hidden items-center gap-1.5">
            <LanguageSelector compact />
            <ThemeToggle />

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(true);
                document.getElementById("mobile-header-search")?.focus();
              }}
              aria-label="Focus search bar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-bg-charcoal text-ink-secondary hover:text-ink-primary"
            >
              <Search size={16} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            </button>

            <Link
              href="/cart"
              aria-label={`Shopping Bag (${cartCount} items)`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-accent-gold-border/70 bg-bg-charcoal px-3 text-xs font-medium text-ink-primary"
            >
              <ShoppingBag size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              <span className="font-mono tabular-nums">{cartCount}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Row 2: Compact Search Bar */}
      <div
        className={cn(
          "lg:hidden border-b border-border-subtle bg-bg-charcoal/95",
          mobileSearchOpen ? "block" : "block"
        )}
      >
        <div className="lux-container py-2">
          <HeaderSearch compact />
        </div>
      </div>

      {/* ROW 2: Desktop Category Navigation Bar */}
      <div className="hidden lg:block border-b border-border-subtle bg-bg-charcoal/95">
        <div className="lux-container flex h-[48px] items-center justify-between gap-4">
          <div className="flex items-center gap-5 xl:gap-6 min-w-0">
            <CategoryDropdown />

            <nav aria-label="Category Navigation" className="flex items-center gap-5 xl:gap-6 overflow-x-auto no-scrollbar">
              {SECONDARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="shrink-0 text-xs font-medium text-ink-secondary transition-colors hover:text-accent-gold"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* More Dropdown for Secondary Categories & Tools */}
            <div ref={moreRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-accent-gold transition-colors"
              >
                <span>More</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform ${moreOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {moreOpen && (
                <div className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-border-strong bg-bg-charcoal p-1.5 shadow-2xl z-50">
                  {MORE_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMoreOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs text-ink-secondary hover:bg-bg-elevated hover:text-accent-gold"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Link
            href="/account/orders"
            className="hidden xl:inline-flex shrink-0 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted hover:text-accent-gold transition-colors"
          >
            Track Order
          </Link>
        </div>
      </div>

      {/* Mobile Slide-Out Drawer */}
      <MobileNavigationDrawer
        open={mobileOpen}
        onClose={() => setOpenForPathname(null)}
      />
    </header>
  );
}
