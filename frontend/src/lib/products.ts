import { ALL_DEMO_PRODUCTS } from "@/data/demoProducts";
import type {
  PaginatedResponse,
  Product,
  ProductFAQ,
  ProductQueryParams,
  ProductReview,
  ReviewSummary,
} from "@/types/product";

/**
 * Product query abstraction layer.
 * Currently backed by the 20-product demonstration dataset;
 * designed to swap cleanly to the Spring Boot REST API in LUX-006.
 */
export function queryProducts(params: ProductQueryParams = {}): PaginatedResponse<Product> {
  const {
    page = 0,
    size = 8,
    category,
    minPrice,
    maxPrice,
    sort = "featured",
    q,
    featured,
    newArrival,
  } = params;

  let results = [...ALL_DEMO_PRODUCTS];

  if (category && category !== "All") {
    const target = category.toLowerCase();
    results = results.filter((p) => p.category.toLowerCase() === target);
  }

  if (featured) {
    results = results.filter((p) => p.featured);
  }

  if (newArrival) {
    results = results.filter((p) => p.isNewArrival);
  }

  if (typeof minPrice === "number" && !Number.isNaN(minPrice)) {
    results = results.filter((p) => p.sellingPrice >= minPrice);
  }

  if (typeof maxPrice === "number" && !Number.isNaN(maxPrice)) {
    results = results.filter((p) => p.sellingPrice <= maxPrice);
  }

  if (q && q.trim().length > 0) {
    const query = q.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.brand.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );
  }

  switch (sort) {
    case "price,asc":
      results.sort((a, b) => a.sellingPrice - b.sellingPrice);
      break;
    case "price,desc":
      results.sort((a, b) => b.sellingPrice - a.sellingPrice);
      break;
    case "popular":
      results.sort((a, b) => b.popularityScore - a.popularityScore);
      break;
    case "name,asc":
      results.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "featured":
    default:
      results.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
      break;
  }

  const totalElements = results.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / size));
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const start = safePage * size;

  return {
    content: results.slice(start, start + size),
    page: safePage,
    size,
    totalElements,
    totalPages,
  };
}

export function getSimilarProducts(product: Product, limit = 6): Product[] {
  const sameCategory = ALL_DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  );
  const others = ALL_DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category !== product.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getCustomersAlsoViewed(product: Product, limit = 8): Product[] {
  return ALL_DEMO_PRODUCTS.filter((p) => p.id !== product.id)
    .sort((a, b) => b.popularityScore - a.popularityScore)
    .slice(0, limit);
}

export function getFrequentlyBoughtTogether(product: Product, limit = 3): Product[] {
  const complementaryCategories =
    product.category === "Rugged Smartphones"
      ? ["Charging Accessories", "Audio Devices", "Electronics Accessories"]
      : ["Charging Accessories", "Electronics Accessories", "Smart Wearables"];

  const matches = ALL_DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && complementaryCategories.includes(p.category)
  );
  return matches.slice(0, limit);
}

export function getProductCompatibility(product: Product): string[] {
  if (product.compatibility && product.compatibility.length > 0) {
    return product.compatibility;
  }
  switch (product.category) {
    case "Rugged Smartphones":
      return ["USB-C PD 3.0 Chargers", "Qi2 / Magnetic Mounts", "Bluetooth 5.x Audio Devices"];
    case "Audio Devices":
      return ["Android & iOS Devices", "Windows & macOS Workstations", "USB-C / 3.5mm Audio Sources"];
    case "Smart Wearables":
      return ["Android 10+ & iOS 15+", "Standard 20mm / 22mm Quick-Release Lugs"];
    case "Charging Accessories":
      return ["USB-C PD Laptops & Tablets", "Rugged Smartphones", "Qi2 Wireless Devices"];
    default:
      return ["USB-C / Thunderbolt Host Devices", "Modern Smartphones & Laptops"];
  }
}

export function getProductFaqs(product: Product): ProductFAQ[] {
  if (product.faqs && product.faqs.length > 0) {
    return product.faqs;
  }
  return [
    {
      question: "Is this demonstration pricing final?",
      answer:
        "No. All prices and availability badges shown in this prototype are illustrative demonstration values. Final retail pricing, GST breakdown, and stock confirmation are provided at checkout once live inventory is connected.",
    },
    {
      question: "Are Cash on Delivery (COD) and GST invoicing supported?",
      answer:
        "Pan-India COD eligibility depends on your delivery PIN code and order value. Official GST tax invoices are issued for eligible consumer and corporate orders.",
    },
    {
      question: "How can I request bulk or enterprise pricing?",
      answer:
        "Use the WhatsApp Advisory button or visit our Bulk Purchase (IndiaMART) channel for corporate quotations and multi-unit orders.",
    },
  ];
}

export function getDemoReviewsForProduct(product: Product): {
  summary: ReviewSummary;
  reviews: ProductReview[];
} {
  if (product.reviews && product.reviewSummary) {
    return { summary: product.reviewSummary, reviews: product.reviews };
  }

  const demoReviews: ProductReview[] = [
    {
      id: `demo-rev-${product.id}-1`,
      productId: product.id,
      author: "Demo Reviewer · Field Operations",
      title: `Solid build quality on ${product.name}`,
      content:
        "Sample demonstration review illustrating how verified customer feedback, build impressions, and category-specific notes will appear once authenticated reviews are enabled.",
      rating: 5,
      createdAt: "2026-10-14",
      verifiedPurchase: false,
      helpfulCount: 0,
      isDemo: true,
    },
    {
      id: `demo-rev-${product.id}-2`,
      productId: product.id,
      author: "Demo Reviewer · Daily Carry",
      title: "Clean finish and reliable daily performance",
      content:
        "Illustrative sample feedback. Actual customer reviews and verified-purchase badges will load from the Spring Boot backend in Phase 2.",
      rating: 4,
      createdAt: "2026-09-28",
      verifiedPurchase: false,
      helpfulCount: 0,
      isDemo: true,
    },
    {
      id: `demo-rev-${product.id}-3`,
      productId: product.id,
      author: "Demo Reviewer · Technical Check",
      title: "Accurate dimensions and packaging",
      content:
        "Demonstration placeholder review for testing rating distribution, sorting, and pagination controls.",
      rating: 5,
      createdAt: "2026-09-10",
      verifiedPurchase: false,
      helpfulCount: 0,
      isDemo: true,
    },
  ];

  return {
    summary: {
      averageRating: 4.7,
      totalCount: demoReviews.length,
      distribution: { 5: 2, 4: 1, 3: 0, 2: 0, 1: 0 },
      isDemo: true,
    },
    reviews: demoReviews,
  };
}
