"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { ICON_DEFAULTS } from "@/lib/tokens";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5">
      <div className="flex items-center rounded-xl border border-border-strong bg-bg-primary/90 p-1 transition-colors focus-within:border-accent-gold-border">
        <label htmlFor="footer-newsletter" className="sr-only">
          Email address
        </label>
        <input
          id="footer-newsletter"
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (submitted) setSubmitted(false);
          }}
          placeholder="you@domain.com"
          className="h-9 w-full bg-transparent px-3 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Subscribe to newsletter"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-accent-gold px-3.5 text-xs font-semibold text-bg-primary transition-colors hover:bg-accent-gold-hover"
        >
          <span>{submitted ? "Joined" : "Join"}</span>
          {submitted ? (
            <Check size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          ) : (
            <ArrowRight size={14} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
          )}
        </button>
      </div>
      {submitted ? (
        <p className="text-xs text-accent-gold" role="status">
          You are on the dispatch list (demo preview).
        </p>
      ) : (
        <p className="text-[11px] text-ink-muted">
          Product launches, rugged field notes, and restock alerts.
        </p>
      )}
    </form>
  );
}
