"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, MapPin } from "lucide-react";
import { BRAND_INFO } from "@/data/homepageContent";
import { ICON_DEFAULTS } from "@/lib/tokens";

const DELIVERY_REGIONS = [
  { id: "india", label: "India", sub: "Pan-India Dispatch" },
  { id: "ncr", label: "Delhi NCR / Noida", sub: "Local Hub · UP 201304" },
  { id: "metro", label: "Mumbai / Bengaluru", sub: "Express Metro Courier" },
  { id: "intl", label: "International Inquiry", sub: "Via Advisory Desk" },
] as const;

export function LocationSelector() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<(typeof DELIVERY_REGIONS)[number]>(
    DELIVERY_REGIONS[0]
  );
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
    <div ref={containerRef} className="relative hidden xl:block shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-1.5 text-left transition-colors hover:border-border-subtle hover:bg-bg-charcoal"
      >
        <MapPin
          size={16}
          strokeWidth={ICON_DEFAULTS.strokeWidth}
          className="text-accent-gold shrink-0"
          aria-hidden="true"
        />
        <div className="leading-tight">
          <span className="block text-[10px] text-ink-muted">Deliver to</span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-primary">
            <Image
              src={BRAND_INFO.flagSrc}
              alt=""
              width={14}
              height={10}
              className="h-[10px] w-[14px] rounded-[1px] object-cover"
            />
            <span>{selected.label}</span>
            <ChevronDown size={12} className="text-ink-muted" aria-hidden="true" />
          </span>
        </div>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select delivery region"
          className="absolute left-0 top-full mt-2 w-60 rounded-xl border border-border-strong bg-bg-charcoal p-1.5 shadow-2xl z-50"
        >
          {DELIVERY_REGIONS.map((region) => {
            const active = region.id === selected.id;
            return (
              <button
                key={region.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setSelected(region);
                  setOpen(false);
                }}
                className={`flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors ${
                  active
                    ? "bg-accent-gold-muted text-accent-gold"
                    : "text-ink-primary hover:bg-bg-elevated"
                }`}
              >
                <span className="text-xs font-medium">{region.label}</span>
                <span className="text-[11px] text-ink-muted">{region.sub}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

