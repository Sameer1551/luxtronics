import React, { useState } from "react";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { useStore } from "../state/StoreContext";

export function AboutPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-8 py-8 mobile:px-4">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "About Luxtronics" }]}
      />
      <div className="rounded-3xl border border-neutral-border bg-white p-8">
        <h1 className="font-['Bricolage_Grotesque'] text-[32px] font-[800]">
          About Luxtronics
        </h1>
        <p className="mt-4 text-body leading-relaxed text-neutral-700">
          Luxtronics is an Indian specialist electronics marketplace focused on
          rugged field smartphones, studio-grade ANC audio, biometric wearables,
          and high-density GaN charging hardware.
        </p>
        <p className="mt-3 text-body leading-relaxed text-neutral-700">
          Built on a modern headless commerce architecture, our storefront is
          engineered to scale cleanly to 250,000+ supplier SKUs while delivering
          fast search, transparent specifications, and GST-compliant invoicing
          for both individual buyers and enterprise fleets.
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useStore();
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForm({ name: "", email: "", message: "" });
    showToast("Message recorded (frontend preview)");
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-8 py-8 mobile:px-4">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Contact Us" }]}
      />
      <div className="grid grid-cols-12 gap-8 rounded-3xl border border-neutral-border bg-white p-8 mobile:grid-cols-1">
        <div className="col-span-5 space-y-3 mobile:col-span-1">
          <h1 className="font-['Bricolage_Grotesque'] text-[28px] font-[800]">
            Contact Luxtronics
          </h1>
          <p className="text-body text-subtext-color">
            Questions about rugged device compatibility, bulk GST orders, or
            warranty support? Reach out to our team.
          </p>
          <div className="pt-3 text-body">
            <p className="font-semibold">Support Hours</p>
            <p className="text-subtext-color">Mon–Sat, 10:00 AM – 7:00 PM IST</p>
          </div>
          <div className="text-body">
            <p className="font-semibold">Email</p>
            <p className="text-subtext-color">support@luxtronics.in</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="col-span-7 space-y-4 mobile:col-span-1"
        >
          <input
            required
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Your email"
            className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
          />
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="How can we help?"
            className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-neutral-900 px-6 py-3 text-body-bold text-white hover:bg-brand-600"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}

export function HelpPage() {
  const faqs = [
    {
      q: "Are GST tax invoices provided for B2B purchases?",
      a: "Yes. All Luxtronics orders support GST-compliant invoicing for personal and business buyers.",
    },
    {
      q: "Which payment methods are accepted?",
      a: "Payment is prepaid online (UPI, cards, netbanking). Cash on delivery is not offered.",
    },
    {
      q: "Do rugged 5G phones work on Indian telecom networks?",
      a: "Yes, our catalogued 5G rugged phones support major Indian sub-6GHz 5G and 4G LTE bands.",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-8 py-8 mobile:px-4">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Help & FAQ" }]}
      />
      <div className="rounded-3xl border border-neutral-border bg-white p-8">
        <h1 className="font-['Bricolage_Grotesque'] text-[30px] font-[800]">
          Help & Frequently Asked Questions
        </h1>
        <div className="mt-6 divide-y divide-neutral-border">
          {faqs.map((faq) => (
            <div key={faq.q} className="py-4 first:pt-0 last:pb-0">
              <h2 className="text-body-bold font-body-bold text-default-font">
                {faq.q}
              </h2>
              <p className="mt-1.5 text-body text-subtext-color">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-8 py-8 mobile:px-4">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Privacy Policy" }]}
      />
      <div className="rounded-3xl border border-neutral-border bg-white p-8 space-y-4">
        <h1 className="font-['Bricolage_Grotesque'] text-[30px] font-[800]">
          Privacy Policy
        </h1>
        <p className="text-body text-neutral-700">
          Luxtronics respects your privacy. In this frontend preview, cart,
          wishlist, pincode, and review preferences are stored locally in your
          browser&apos;s localStorage and are never transmitted to third-party
          suppliers.
        </p>
        <p className="text-body text-neutral-700">
          When backend services are connected, customer account, shipping, and
          payment data will be processed strictly over encrypted HTTPS channels
          in compliance with applicable Indian data protection standards.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-8 py-8 mobile:px-4">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Terms & Conditions" }]}
      />
      <div className="rounded-3xl border border-neutral-border bg-white p-8 space-y-4">
        <h1 className="font-['Bricolage_Grotesque'] text-[30px] font-[800]">
          Terms & Conditions
        </h1>
        <p className="text-body text-neutral-700">
          All product specifications, pricing, and delivery estimates displayed
          in this frontend preview are subject to live inventory and supplier
          synchronization once backend services are active.
        </p>
        <p className="text-body text-neutral-700">
          Orders placed in preview mode are simulated locally and do not create
          binding payment or fulfillment obligations.
        </p>
      </div>
    </div>
  );
}

