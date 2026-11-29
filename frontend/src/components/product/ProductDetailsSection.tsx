"use client";

import { useState } from "react";
import {
  Box,
  ChevronDown,
  Cpu,
  Layers,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Product, ProductFAQ } from "@/types/product";
import { ICON_DEFAULTS } from "@/lib/tokens";

interface ProductDetailsSectionProps {
  product: Product;
  compatibility: string[];
  faqs: ProductFAQ[];
}

export function ProductDetailsSection({
  product,
  compatibility,
  faqs,
}: ProductDetailsSectionProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="product-details-heading"
      className="space-y-6 border-t border-border-subtle pt-8 lg:pt-10"
    >
      <div className="space-y-1.5">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
          Product Dossier
        </p>
        <h2
          id="product-details-heading"
          className="font-display text-2xl sm:text-3xl font-medium text-ink-primary"
        >
          Specifications, Compatibility &amp; Care
        </h2>
      </div>

      {/* Overview & Key Features */}
      <div className="grid gap-6 lg:grid-cols-12">
        <article className="lg:col-span-7 rounded-2xl border border-border-subtle bg-bg-charcoal p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-accent-gold">
            <Layers size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>A. Product Overview</span>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-ink-secondary">
            {product.description}
          </p>
          <p className="text-xs text-ink-muted">
            Demonstration catalogue entry ({product.supplierItemNo}). Full
            manufacturer datasheet and verified warranty documentation attach
            during supplier integration.
          </p>
        </article>

        <article className="lg:col-span-5 rounded-2xl border border-border-subtle bg-bg-charcoal p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-accent-gold">
            <Sparkles size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>B. Key Features</span>
          </div>
          <ul className="space-y-2 text-sm text-ink-secondary">
            {product.highlights.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold"
                  aria-hidden="true"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* Technical Specifications Table + Compatibility + Box */}
      <div className="grid gap-6 lg:grid-cols-12">
        <article className="lg:col-span-7 rounded-2xl border border-border-subtle bg-bg-charcoal p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-accent-gold">
            <Cpu size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
            <span>C. Technical Specifications</span>
          </div>
          <div className="overflow-hidden rounded-xl border border-border-subtle">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-border-subtle">
                <tr className="bg-bg-primary/60">
                  <th className="w-2/5 px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
                    Brand
                  </th>
                  <td className="px-4 py-3 font-mono text-xs sm:text-sm text-ink-primary">
                    {product.brand}
                  </td>
                </tr>
                <tr>
                  <th className="px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
                    Category
                  </th>
                  <td className="px-4 py-3 font-mono text-xs sm:text-sm text-ink-primary">
                    {product.category}
                  </td>
                </tr>
                <tr className="bg-bg-primary/60">
                  <th className="px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
                    Demo Identifier
                  </th>
                  <td className="px-4 py-3 font-mono text-xs sm:text-sm text-ink-primary">
                    {product.supplierItemNo}
                  </td>
                </tr>
                {product.specs.map((spec, idx) => (
                  <tr
                    key={spec.label}
                    className={idx % 2 === 1 ? "bg-bg-primary/60" : undefined}
                  >
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
                      {spec.label}
                    </th>
                    <td className="px-4 py-3 font-mono text-xs sm:text-sm text-ink-primary">
                      {spec.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <div className="lg:col-span-5 space-y-6">
          <article className="rounded-2xl border border-border-subtle bg-bg-charcoal p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-accent-gold">
              <Box size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              <span>D. Compatibility &amp; E. What&apos;s in the Box</span>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted mb-1.5">
                  Compatible With
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {compatibility.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-border-strong bg-bg-primary px-2.5 py-1 text-xs text-ink-secondary"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-border-subtle pt-3">
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted mb-1.5">
                  In the Box (Demo Spec)
                </p>
                <ul className="space-y-1.5 text-sm text-ink-secondary">
                  {product.boxContents.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-border-subtle bg-bg-charcoal p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-accent-gold">
              <ShieldCheck size={15} strokeWidth={ICON_DEFAULTS.strokeWidth} aria-hidden="true" />
              <span>F. Warranty &amp; G. Shipping / Returns</span>
            </div>
            <div className="space-y-2 text-xs sm:text-sm text-ink-secondary leading-relaxed">
              <p>
                <strong className="text-ink-primary font-medium">Warranty (Demo Disclaimer):</strong>{" "}
                {product.warrantyInfo ??
                  "Manufacturer warranty terms are verified per SKU upon live supplier integration and stated on your GST tax invoice."}
              </p>
              <p className="flex items-start gap-2 pt-1">
                <RotateCcw
                  size={14}
                  className="mt-0.5 shrink-0 text-accent-gold"
                  aria-hidden="true"
                />
                <span>
                  {product.shippingInfo ??
                    "Pan-India courier dispatch, COD eligibility, and replacement terms are governed by confirmed merchant policies at checkout."}
                </span>
              </p>
            </div>
          </article>
        </div>
      </div>

      {/* H. Frequently Asked Questions Accordion */}
      <article className="rounded-2xl border border-border-subtle bg-bg-charcoal p-6 space-y-4">
        <h3 className="font-display text-xl sm:text-2xl font-medium text-ink-primary">
          Frequently Asked Questions
        </h3>
        <div className="divide-y divide-border-subtle border-t border-border-subtle">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question} className="py-3.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-ink-primary hover:text-accent-gold transition-colors"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={16}
                    strokeWidth={ICON_DEFAULTS.strokeWidth}
                    className={`shrink-0 text-accent-gold transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary max-w-3xl">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </article>
    </section>
  );
}

