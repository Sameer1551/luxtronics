"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, Globe } from "lucide-react";
import { BRAND_INFO } from "@/data/homepageContent";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  SUPPORTED_CURRENCIES,
  useCurrency,
} from "@/components/providers/CurrencyProvider";

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const { currency, currencyOption, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) ??
    SUPPORTED_LANGUAGES[0];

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
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select language and currency"
        className="inline-flex h-8 items-center gap-1 rounded-md border border-transparent px-2 text-[11px] font-semibold text-ink-primary transition-colors hover:border-border-subtle hover:bg-bg-charcoal"
      >
        {!compact && (
          <Globe size={13} className="text-accent-gold shrink-0" aria-hidden="true" />
        )}
        <span className="uppercase font-mono">{activeLang.code}</span>
        {!compact && (
          <span className="text-ink-muted font-mono">· {currencyOption.symbol}</span>
        )}
        <ChevronDown size={11} className="text-ink-muted" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Change language and currency"
          className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-border-strong bg-bg-elevated p-3.5 shadow-2xl z-50"
        >
          <p className="text-[11px] font-medium text-ink-muted pb-2">
            Change language
          </p>

          <div className="space-y-1">
            {SUPPORTED_LANGUAGES.map((lang, idx) => {
              const active = lang.code === language;
              return (
                <div key={lang.code}>
                  <button
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    className="flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left text-xs text-ink-primary hover:bg-bg-surface-hover transition-colors"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        active ? "border-accent-gold" : "border-border-strong"
                      }`}
                      aria-hidden="true"
                    >
                      {active && (
                        <span className="h-2 w-2 rounded-full bg-accent-gold" />
                      )}
                    </span>
                    <span>
                      {lang.nativeLabel} -{" "}
                      <span className="uppercase font-mono text-[11px] text-ink-muted">
                        {lang.code}
                      </span>
                    </span>
                  </button>
                  {idx === 0 && (
                    <div className="my-1.5 border-b border-border-subtle" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-3 border-t border-border-subtle pt-3 space-y-2 text-[11px]">
            <div>
              <label
                htmlFor="header-currency-select"
                className="block text-ink-muted mb-1.5"
              >
                Change currency
              </label>
              <select
                id="header-currency-select"
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value as typeof currency)
                }
                className="h-8 w-full rounded-lg border border-border-strong bg-bg-charcoal px-2.5 font-mono text-xs text-ink-primary focus:border-accent-gold focus:outline-none"
              >
                {SUPPORTED_CURRENCIES.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.symbol} - {cur.code} - {cur.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pt-1 text-ink-secondary">
              <Image
                src={BRAND_INFO.flagSrc}
                alt="India"
                width={15}
                height={11}
                className="h-[11px] w-[15px] rounded-[2px] object-cover shrink-0"
              />
              <span>You are shopping on Luxtronics.in</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
