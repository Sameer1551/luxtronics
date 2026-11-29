"use client";

import Link from "next/link";

export default function ShopError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="flex-1 bg-bg-primary py-16">
      <div className="lux-container max-w-xl rounded-2xl border border-border-subtle bg-bg-charcoal p-8 text-center space-y-4">
        <p className="text-xs uppercase tracking-[0.2em] text-accent-gold">
          Catalogue Notice
        </p>
        <h1 className="font-display text-3xl font-medium text-ink-primary">
          Unable to load catalogue
        </h1>
        <p className="text-sm text-ink-secondary">
          An unexpected error occurred while rendering the product catalogue.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-accent-gold bg-accent-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-bg-primary"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-border-strong bg-bg-elevated px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-primary"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}

