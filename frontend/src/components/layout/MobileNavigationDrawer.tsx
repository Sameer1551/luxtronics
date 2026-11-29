"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  MessageCircle,
  Package,
  User,
} from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/data/demoProducts";
import { BRAND_INFO } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { LUXURY_EASE } from "@/lib/motion";

interface MobileNavigationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNavigationDrawer({
  open,
  onClose,
}: MobileNavigationDrawerProps) {
  const [categoriesOpen, setCategoriesOpen] = useState(true);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 top-16 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
          />
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className="fixed left-0 top-16 bottom-0 z-50 w-[86vw] max-w-sm overflow-y-auto border-r border-border-strong bg-bg-charcoal p-5 lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="space-y-5">
              {/* All Categories Accordion */}
              <div className="space-y-2 border-b border-border-subtle pb-4">
                <button
                  type="button"
                  onClick={() => setCategoriesOpen((prev) => !prev)}
                  aria-expanded={categoriesOpen}
                  className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.16em] text-accent-gold"
                >
                  <span>All Categories</span>
                  <ChevronDown
                    size={15}
                    className={`transition-transform ${categoriesOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {categoriesOpen && (
                  <ul className="space-y-1 pt-1">
                    <li>
                      <Link
                        href="/shop"
                        onClick={onClose}
                        className="block rounded-lg px-3 py-2 text-sm text-ink-primary hover:bg-bg-elevated"
                      >
                        Shop All Products
                      </Link>
                    </li>
                    {PRODUCT_CATEGORIES.map((category) => (
                      <li key={category}>
                        <Link
                          href={`/shop?category=${encodeURIComponent(category)}`}
                          onClick={onClose}
                          className="block rounded-lg px-3 py-2 text-sm text-ink-secondary hover:bg-bg-elevated hover:text-ink-primary"
                        >
                          {category}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Discovery & Business Links */}
              <div className="space-y-1 border-b border-border-subtle pb-4">
                <Link
                  href="/shop?sort=popular"
                  onClick={onClose}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-ink-primary hover:bg-bg-elevated"
                >
                  Best Selling
                </Link>
                <Link
                  href="/shop?newArrival=true"
                  onClick={onClose}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-ink-primary hover:bg-bg-elevated"
                >
                  New Arrivals (Demo)
                </Link>
                <Link
                  href="/marketplaces/indiamart"
                  onClick={onClose}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink-primary hover:bg-bg-elevated"
                >
                  <span>Bulk Purchase</span>
                  <span className="rounded border border-accent-gold-border bg-accent-gold-muted px-2 py-0.5 text-[10px] text-accent-gold">
                    IndiaMART
                  </span>
                </Link>
                <Link
                  href="/account/orders"
                  onClick={onClose}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-primary hover:bg-bg-elevated"
                >
                  <Package size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} className="text-accent-gold" aria-hidden="true" />
                  <span>Track Order</span>
                </Link>
              </div>

              {/* Account & WhatsApp */}
              <div className="space-y-2.5">
                <Link
                  href="/account"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-bg-primary py-2.5 text-xs font-medium text-ink-secondary hover:border-accent-gold-border hover:text-ink-primary"
                >
                  <User size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                  <span>Account</span>
                </Link>

                <a
                  href={BRAND_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-accent-gold bg-accent-gold py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-bg-primary"
                >
                  <MessageCircle size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
                  <span>WhatsApp Advisory</span>
                </a>
              </div>
            </nav>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

