"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { ICON_DEFAULTS } from "@/lib/tokens";

const CATEGORY_GROUPS = [
  {
    name: "Rugged Smartphones",
    href: "/shop?category=Rugged%20Smartphones",
    subcategories: [
      { label: "Projector Phones", href: "/shop?category=Rugged%20Smartphones&q=Projector" },
      { label: "Modular Ecosystems", href: "/shop?category=Rugged%20Smartphones&q=RugKing" },
      { label: "Tool-Grade Handsets", href: "/shop?category=Rugged%20Smartphones&q=Hyper" },
    ],
  },
  {
    name: "Audio Devices",
    href: "/shop?category=Audio%20Devices",
    subcategories: [
      { label: "Studio ANC Headphones", href: "/shop?category=Audio%20Devices&q=Headphones" },
      { label: "True Wireless Earbuds", href: "/shop?category=Audio%20Devices&q=Earbuds" },
      { label: "Portable Speakers & DACs", href: "/shop?category=Audio%20Devices&q=Speaker" },
    ],
  },
  {
    name: "Smart Wearables",
    href: "/shop?category=Smart%20Wearables",
    subcategories: [
      { label: "Rugged GPS Smartwatches", href: "/shop?category=Smart%20Wearables&q=Smartwatch" },
      { label: "Titanium Smart Rings", href: "/shop?category=Smart%20Wearables&q=Ring" },
      { label: "Silicone Watch Bands", href: "/shop?category=Smart%20Wearables&q=Band" },
    ],
  },
  {
    name: "Charging Accessories",
    href: "/shop?category=Charging%20Accessories",
    subcategories: [
      { label: "Magnetic Power Banks", href: "/shop?category=Charging%20Accessories&q=MagDock" },
      { label: "100W GaN Fast Chargers", href: "/shop?category=Charging%20Accessories&q=GaN" },
      { label: "240W Cables & Stands", href: "/shop?category=Charging%20Accessories&q=Cable" },
    ],
  },
  {
    name: "Electronics Accessories",
    href: "/shop?category=Electronics%20Accessories",
    subcategories: [
      { label: "USB4 NVMe Enclosures", href: "/shop?category=Electronics%20Accessories&q=SSD" },
      { label: "8-in-1 Workstation Hubs", href: "/shop?category=Electronics%20Accessories&q=Hub" },
      { label: "Aramid Armor Cases", href: "/shop?category=Electronics%20Accessories&q=Case" },
    ],
  },
] as const;

export function CategoryDropdown() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      className="relative shrink-0"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="true"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-accent-gold-border/50 bg-bg-primary px-3 text-xs font-medium text-accent-gold transition-colors hover:border-accent-gold hover:bg-bg-elevated"
      >
        <LayoutGrid size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
        <span>All Categories</span>
        <ChevronDown
          size={13}
          strokeWidth={ICON_DEFAULTS.strokeWidth}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full pt-1.5 z-50 w-[720px] max-w-[90vw]">
          <div className="rounded-2xl border border-border-strong bg-bg-charcoal p-5 shadow-2xl grid grid-cols-2 lg:grid-cols-3 gap-5">
            {CATEGORY_GROUPS.map((group) => (
              <div key={group.name} className="space-y-2">
                <Link
                  href={group.href}
                  onClick={() => setOpen(false)}
                  className="block text-xs font-semibold uppercase tracking-[0.14em] text-accent-gold hover:underline"
                >
                  {group.name}
                </Link>
                <ul className="space-y-1.5">
                  {group.subcategories.map((sub) => (
                    <li key={sub.label}>
                      <Link
                        href={sub.href}
                        onClick={() => setOpen(false)}
                        className="block text-xs text-ink-secondary hover:text-ink-primary transition-colors"
                      >
                        {sub.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="rounded-xl border border-border-subtle bg-bg-primary p-3.5 space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                Quick Collections
              </p>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <Link
                    href="/shop?sort=popular"
                    onClick={() => setOpen(false)}
                    className="text-ink-primary hover:text-accent-gold"
                  >
                    Best Selling Hardware
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?newArrival=true"
                    onClick={() => setOpen(false)}
                    className="text-ink-primary hover:text-accent-gold"
                  >
                    New Arrivals (Demo)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/marketplaces/indiamart"
                    onClick={() => setOpen(false)}
                    className="text-ink-primary hover:text-accent-gold"
                  >
                    Bulk Purchase (IndiaMART)
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

