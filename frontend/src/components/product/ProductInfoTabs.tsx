"use client";

import { useState } from "react";
import type { Product } from "@/types/product";

interface ProductInfoTabsProps {
  product: Product;
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "features", label: "Features" },
  { id: "specs", label: "Technical Specifications" },
  { id: "box", label: "What's in the Box" },
  { id: "shipping", label: "Shipping & Returns" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ProductInfoTabs({ product }: ProductInfoTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  return (
    <section
      aria-label="Product details and specifications"
      className="rounded-2xl border border-border-subtle bg-bg-charcoal overflow-hidden"
    >
      <div
        role="tablist"
        aria-label="Product information sections"
        className="flex overflow-x-auto border-b border-border-subtle bg-bg-elevated"
      >
        {TABS.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 border-b-2 px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                active
                  ? "border-accent-gold text-accent-gold bg-bg-charcoal"
                  : "border-transparent text-ink-secondary hover:text-ink-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-6 sm:p-8">
        {activeTab === "overview" && (
          <div className="space-y-3 max-w-3xl">
            <h3 className="font-display text-2xl font-medium text-ink-primary">
              Product Overview
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-ink-secondary">
              {product.description}
            </p>
            <p className="text-xs text-ink-muted">
              Demonstration product entry ({product.supplierItemNo}). Full
              manufacturer datasheet and warranty documentation will attach
              during supplier integration.
            </p>
          </div>
        )}

        {activeTab === "features" && (
          <div className="space-y-3 max-w-3xl">
            <h3 className="font-display text-2xl font-medium text-ink-primary">
              Key Features
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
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
          </div>
        )}

        {activeTab === "specs" && (
          <div className="space-y-4">
            <h3 className="font-display text-2xl font-medium text-ink-primary">
              Technical Specifications
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="rounded-lg border border-border-subtle bg-bg-primary p-3.5">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                  Brand
                </dt>
                <dd className="mt-1 font-mono text-sm text-ink-primary">
                  {product.brand}
                </dd>
              </div>
              <div className="rounded-lg border border-border-subtle bg-bg-primary p-3.5">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                  Demo Identifier
                </dt>
                <dd className="mt-1 font-mono text-sm text-ink-primary">
                  {product.supplierItemNo}
                </dd>
              </div>
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-lg border border-border-subtle bg-bg-primary p-3.5"
                >
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                    {spec.label}
                  </dt>
                  <dd className="mt-1 font-mono text-sm text-ink-primary">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {activeTab === "box" && (
          <div className="space-y-3 max-w-2xl">
            <h3 className="font-display text-2xl font-medium text-ink-primary">
              What&apos;s in the Box (Demo Spec)
            </h3>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {product.boxContents.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === "shipping" && (
          <div className="space-y-3 max-w-3xl text-sm text-ink-secondary leading-relaxed">
            <h3 className="font-display text-2xl font-medium text-ink-primary">
              Shipping &amp; Returns
            </h3>
            <p>
              Pan-India courier dispatch, Cash on Delivery availability, and
              replacement window terms are subject to merchant confirmation and
              order-level pincode verification.
            </p>
            <p>
              GST tax invoicing is supported for consumer and corporate orders
              upon final checkout launch.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

