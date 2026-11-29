import { notFound } from "next/navigation";
import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";

const POLICY_PAGES: Record<string, { title: string; description: string }> = {
  "shipping-policy": {
    title: "Shipping Policy",
    description:
      "Pan-India dispatch timelines, courier partners, and shipping fee thresholds are subject to final merchant verification.",
  },
  "returns-refunds": {
    title: "Returns & Refunds",
    description:
      "Replacement and reverse-pickup eligibility for sealed hardware is governed by confirmed merchant warranty terms.",
  },
  terms: {
    title: "Terms of Service",
    description:
      "Luxtronics storefront terms of service and commercial conditions.",
  },
  privacy: {
    title: "Privacy Policy",
    description:
      "How Luxtronics handles customer inquiry, order, and communication data.",
  },
  faq: {
    title: "FAQ & Help",
    description:
      "Frequently asked questions regarding rugged handsets, GST invoicing, and Cash on Delivery eligibility.",
  },
};

export function generateStaticParams() {
  return Object.keys(POLICY_PAGES).map((slug) => ({ slug }));
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = POLICY_PAGES[slug];

  if (!page) {
    notFound();
  }

  return (
    <RoutePlaceholder
      eyebrow="Customer Care"
      title={page.title}
      description={page.description}
    />
  );
}

