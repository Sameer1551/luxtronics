"use client";

import { useState, type FormEvent } from "react";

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
      <div className="flex items-center gap-2">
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
          placeholder="you@example.com"
          className="h-10 w-full rounded-lg border border-border-strong bg-bg-charcoal px-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-gold focus:outline-none"
        />
        <button
          type="submit"
          className="h-10 shrink-0 rounded-lg border border-accent-gold bg-accent-gold px-4 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary transition-colors hover:bg-accent-gold-hover"
        >
          Subscribe
        </button>
      </div>
      {submitted && (
        <p className="text-xs text-accent-gold" role="status">
          Demo preview: subscription recorded locally.
        </p>
      )}
    </form>
  );
}

