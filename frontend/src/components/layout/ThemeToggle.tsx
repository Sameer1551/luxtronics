"use client";

import { Moon, Sun } from "lucide-react";
import { ICON_DEFAULTS } from "@/lib/tokens";
import { useTheme } from "@/components/providers/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to night mode" : "Switch to day mode"}
      title={isLight ? "Night Mode" : "Day Mode"}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-bg-charcoal text-ink-secondary transition-colors hover:border-accent-gold-border hover:text-accent-gold"
    >
      {isLight ? (
        <Moon size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
      ) : (
        <Sun size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
      )}
    </button>
  );
}

