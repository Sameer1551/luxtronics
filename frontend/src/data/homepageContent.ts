export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

export interface TrustItem {
  title: string;
  detail: string;
}

export interface DemonstrationItem {
  index: string;
  category: string;
  title: string;
  subtitle: string;
  productSlug: string;
  productName: string;
  demoPriceInr: number;
  image: string;
  specs: Array<{ label: string; value: string }>;
}

export interface StandardPillar {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  tag: string;
}

export interface MarketplaceChannel {
  index: string;
  code: string;
  name: string;
  badge: string;
  summary: string;
  href: string;
}

export interface SocialChannel {
  index: string;
  platform: string;
  eyebrow: string;
  description: string;
  href: string;
}

export const BRAND_INFO = {
  name: "LUXTRONICS",
  tagline: "THE ELECTRONICS EDIT",
  logoSrc: "/images/brand/luxtronics-circuit-emblem.png",
  flagSrc: "/flags/in.svg",
  mission:
    "Technology selected for demanding work, connected living and the moments in between.",
  address: "Suite 2601, Tower-16, Lotus Boulevard, Sector 100, Noida, UP 201304",
  phonePrimary: "+91 92664 33722",
  phonePrimaryHref: "tel:+919266433722",
  whatsappDisplay: "+91 81304 68816",
  whatsappHref: "https://wa.me/918130468816",
  copyright: "© 2026 LUXTRONICS. All Rights Reserved.",
} as const;

export const PRIMARY_NAV: NavItem[] = [
  { label: "Shop All", href: "/shop" },
  { label: "Best Selling", href: "/shop?sort=popular" },
  { label: "Bulk Purchase", href: "/marketplaces/indiamart", badge: "IndiaMART" },
  { label: "Track Order", href: "/account/orders" },
];

export const HERO_CONTENT = {
  eyebrow: "Rugged Series · Direct Shipping Across India",
  headline: "Built for the edge of everything.",
  description:
    "Projector phones, accessory ecosystems and tool-grade rugged handsets — curated hardware with Pan-India fulfillment and transparent GST billing (demo catalogue; confirm final terms at checkout).",
  primaryCta: { label: "Shop Rugged Phones", href: "/shop?category=Rugged%20Smartphones" },
  secondaryCta: { label: "See the lineup", href: "#the-lineup" },
} as const;

export const TRUST_STRIP_ITEMS: TrustItem[] = [
  {
    title: "Genuine Manufacturer Stock",
    detail: "Brand-sealed hardware sourcing",
  },
  {
    title: "Pan-India Dispatch",
    detail: "Shipping terms confirmed at checkout",
  },
  {
    title: "Replacement Support",
    detail: "Subject to eligible return policy",
  },
  {
    title: "GST Billing & COD Options",
    detail: "Verified per order & pincode",
  },
];

export const MASTER_DEMONSTRATIONS: DemonstrationItem[] = [
  {
    index: "01",
    category: "Projector Phone",
    title: "A cinema that fits in a cargo pocket.",
    subtitle:
      "A 220-lumen DLP projector throws a 1080P picture on any wall, backed by a 1200-lumen rear camping floodlight.",
    productSlug: "8849-tank-x-projector-phone",
    productName: "8849 Tank X",
    demoPriceInr: 54999,
    image: "/images/products/tank-x.jpg",
    specs: [
      { label: "Projector", value: "220 lm" },
      { label: "Resolution", value: "1080P" },
      { label: "Camp Light", value: "1200 lm" },
      { label: "Chipset", value: "Dimensity 8200" },
    ],
  },
  {
    index: "02",
    category: "Accessory Ecosystem",
    title: "One phone. A whole kit around it.",
    subtitle:
      "Snap it into the armor case on the trail, drop it onto a magnetic charging dock at your desk, or mount it in the field.",
    productSlug: "ulefone-rugking-2-pro",
    productName: "Ulefone RugKing 2 Pro",
    demoPriceInr: 24999,
    image: "/images/products/rugking-2-pro.jpg",
    specs: [
      { label: "Snap-in Kit", value: "3 Modules" },
      { label: "Ingress", value: "IP68 / IP69K" },
      { label: "Docking", value: "Magnetic" },
      { label: "Standard", value: "MIL-STD-810H" },
    ],
  },
  {
    index: "03",
    category: "Tool-Grade Toughness",
    title: "Tested where phones usually die.",
    subtitle:
      "Built for concrete dust, rainstorms, and extreme job-site impact with sealed ports and expedition-grade battery endurance.",
    productSlug: "hotwav-hyper-7-pro",
    productName: "HOTWAV Hyper 7 Pro",
    demoPriceInr: 28999,
    image: "/images/products/hyper-7-pro.jpg",
    specs: [
      { label: "Chassis", value: "Reinforced" },
      { label: "Protection", value: "IP69K" },
      { label: "Display", value: "120Hz Sealed" },
      { label: "Grade", value: "Job-Site" },
    ],
  },
  {
    index: "04",
    category: "Studio Audio",
    title: "Reference acoustics without distraction.",
    subtitle:
      "45dB hybrid active noise cancellation paired with 40mm dynamic drivers and 60-hour wireless endurance.",
    productSlug: "luxtronics-studio-anc-headphones",
    productName: "Studio ANC Headphones",
    demoPriceInr: 12999,
    image: "/images/products/anc-headphones.jpg",
    specs: [
      { label: "Drivers", value: "40mm Dynamic" },
      { label: "ANC Depth", value: "Up to 45dB" },
      { label: "Battery", value: "60 Hours" },
      { label: "Codec", value: "LDAC / AAC" },
    ],
  },
];

export const LUXTRONICS_STANDARD_PILLARS: StandardPillar[] = [
  {
    index: "01",
    eyebrow: "Doorstep Inspection",
    title: "Cash On Delivery",
    description:
      "Eligible orders support Pan-India doorstep verification and cash-on-delivery options depending on pincode serviceability.",
    tag: "Pincode Verified",
  },
  {
    index: "02",
    eyebrow: "Replacement Window",
    title: "Hassle-Free Returns",
    description:
      "Structured replacement assistance for eligible sealed hardware defects, coordinated with reverse courier pickup where applicable.",
    tag: "Policy Governed",
  },
  {
    index: "03",
    eyebrow: "Live Shipment Updates",
    title: "Real-Time Tracking",
    description:
      "End-to-end dispatch milestones and courier tracking links accessible directly from your Luxtronics order status page.",
    tag: "Order Visibility",
  },
  {
    index: "04",
    eyebrow: "Technical Guidance",
    title: "Product Concierge",
    description:
      "Speak directly with our Noida hardware specialists for compatibility checks, rugged specifications, and enterprise quotations.",
    tag: "Direct Advisory",
  },
];

export const MARKETPLACE_CHANNELS: MarketplaceChannel[] = [
  {
    index: "01",
    code: "A",
    name: "Amazon",
    badge: "Retail Portal",
    summary: "Consumer marketplace portal · Store link pending verification",
    href: "/marketplaces/amazon",
  },
  {
    index: "02",
    code: "F",
    name: "Flipkart",
    badge: "Retail Portal",
    summary: "Consumer marketplace portal · Store link pending verification",
    href: "/marketplaces/flipkart",
  },
  {
    index: "03",
    code: "W",
    name: "Walmart",
    badge: "Enterprise Portal",
    summary: "Enterprise marketplace channel · Warranty terms per listing",
    href: "/marketplaces/walmart",
  },
  {
    index: "04",
    code: "J",
    name: "JioMart",
    badge: "Retail Portal",
    summary: "Nationwide retail portal · GST invoicing per order",
    href: "/marketplaces/jiomart",
  },
  {
    index: "05",
    code: "E",
    name: "Etsy",
    badge: "Specialty Portal",
    summary: "Specialty accessories portal · Store link pending verification",
    href: "/marketplaces/etsy",
  },
  {
    index: "06",
    code: "I",
    name: "IndiaMART",
    badge: "B2B Inquiry",
    summary: "Corporate & wholesale sourcing inquiries · GST billing",
    href: "/marketplaces/indiamart",
  },
];

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    index: "01",
    platform: "Instagram",
    eyebrow: "Reels & Unboxing",
    description: "Product reels, demonstrations and launches",
    href: "/connect/instagram",
  },
  {
    index: "02",
    platform: "YouTube",
    eyebrow: "Lab Teardowns",
    description: "Reviews, setup videos and comparisons",
    href: "/connect/youtube",
  },
  {
    index: "03",
    platform: "Facebook",
    eyebrow: "Owner Community",
    description: "Updates, offers and community posts",
    href: "/connect/facebook",
  },
  {
    index: "04",
    platform: "Pinterest",
    eyebrow: "Design Boards",
    description: "Product inspiration and technology collections",
    href: "/connect/pinterest",
  },
];

export const FOOTER_COLUMNS = {
  shop: [
    { label: "Rugged Smartphones", href: "/shop?category=Rugged%20Smartphones" },
    { label: "Audio Devices", href: "/shop?category=Audio%20Devices" },
    { label: "Smart Wearables", href: "/shop?category=Smart%20Wearables" },
    { label: "Charging Accessories", href: "/shop?category=Charging%20Accessories" },
    { label: "All Products", href: "/shop" },
    { label: "Best Sellers", href: "/shop?sort=popular" },
  ],
  marketplaces: [
    { label: "Amazon", href: "/marketplaces/amazon" },
    { label: "Flipkart", href: "/marketplaces/flipkart" },
    { label: "Walmart", href: "/marketplaces/walmart" },
    { label: "IndiaMART", href: "/marketplaces/indiamart" },
  ],
  customerCare: [
    { label: "Contact Us", href: "/contact" },
    { label: "Track Order", href: "/account/orders" },
    { label: "Shipping Policy", href: "/shipping-policy" },
    { label: "Returns & Refunds", href: "/returns-refunds" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "FAQ & Help", href: "/faq" },
  ],
} as const;

