import { ALL_DEMO_PRODUCTS } from "@/data/demoProducts";
import type { PaginatedResponse, Product, ProductQueryParams } from "@/types/product";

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

export function getSimilarProducts(product: Product, limit = 4): Product[] {
  const sameCategory = ALL_DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = ALL_DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category !== product.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getFrequentlyBoughtTogether(product: Product, limit = 2): Product[] {
  const complementaryCategories =
    product.category === "Rugged Smartphones"
      ? ["Charging Accessories", "Audio Devices", "Electronics Accessories"]
      : ["Charging Accessories", "Electronics Accessories", "Smart Wearables"];

  const matches = ALL_DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && complementaryCategories.includes(p.category)
  );
  return matches.slice(0, limit);
}

