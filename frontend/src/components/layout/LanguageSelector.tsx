"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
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
        aria-label="Select language"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-charcoal px-2.5 text-xs font-medium text-ink-primary transition-colors hover:border-accent-gold-border hover:text-accent-gold"
      >
        <Globe
          size={14}
          strokeWidth={ICON_DEFAULTS.strokeWidth}
          className="text-accent-gold shrink-0"
          aria-hidden="true"
        />
        <span className="uppercase font-mono text-[11px]">
          {activeLang.code}
        </span>
        {!compact && (
          <span className="hidden xl:inline text-ink-secondary">
            {activeLang.nativeLabel}
          </span>
        )}
        <ChevronDown size={12} className="text-ink-muted" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Language options"
          className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-border-strong bg-bg-charcoal p-1.5 shadow-2xl z-50"
        >
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLanguage(lang.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors ${
                  active
                    ? "bg-accent-gold-muted text-accent-gold font-medium"
                    : "text-ink-primary hover:bg-bg-elevated"
                }`}
              >
                <span>{lang.nativeLabel}</span>
                <span className="font-mono text-[10px] uppercase text-ink-muted">
                  {lang.code}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

