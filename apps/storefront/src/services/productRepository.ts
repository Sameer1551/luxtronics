import {
  MOCK_BRANDS,
  MOCK_CATEGORIES,
  MOCK_DEALS,
  MOCK_HERO_SLIDES,
  MOCK_PRODUCTS,
} from "../mocks/products";
import type {
  BrandInfo,
  CategoryInfo,
  DealItem,
  FacetBucket,
  HeroSlide,
  PaginatedResult,
  Product,
  ProductQueryParams,
} from "../types/product";

export interface ProductRepository {
  queryProducts(params: ProductQueryParams): Promise<PaginatedResult<Product>>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getProductsByIds(ids: string[]): Promise<Product[]>;
  getRelatedProducts(product: Product, limit?: number): Promise<Product[]>;
  getSimilarProducts(product: Product, limit?: number): Promise<Product[]>;
  getFrequentlyBoughtTogether(product: Product): Promise<Product[]>;
  getComparableProducts(product: Product, limit?: number): Promise<Product[]>;
  getCategories(): Promise<CategoryInfo[]>;
  getBrands(): Promise<BrandInfo[]>;
  getDeals(): Promise<DealItem[]>;
  getHeroSlides(): Promise<HeroSlide[]>;
}

/**
 * Simulates server-side filtering, faceting, sorting, and pagination
 * against temporary mock fixtures. In production, this is replaced by
 * HttpProductRepository calling Spring Boot + Meilisearch.
 */
class MockProductRepository implements ProductRepository {
  async queryProducts(
    params: ProductQueryParams
  ): Promise<PaginatedResult<Product>> {
    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.max(1, Math.min(48, params.pageSize ?? 24));

    let basePool = [...MOCK_PRODUCTS];

    if (params.category && params.category !== "all") {
      basePool = basePool.filter((p) => p.categorySlug === params.category);
    }

    if (params.tag === "featured") {
      basePool = basePool.filter((p) => p.isFeatured);
    } else if (params.tag === "bestSeller") {
      basePool = basePool.filter((p) => p.isBestSeller);
    } else if (params.tag === "newArrival") {
      basePool = basePool.filter((p) => p.isNewArrival);
    } else if (params.tag === "trending") {
      basePool = basePool.filter((p) => p.isTrending);
    } else if (params.tag === "deals") {
      basePool = basePool.filter((p) => (p.discountPercent ?? 0) > 0);
    }

    if (params.query && params.query.trim()) {
      const q = params.query.trim().toLowerCase();
      basePool = basePool.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.shortTitle && p.shortTitle.toLowerCase().includes(q)) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    // Compute facets before brand/price/rating/stock filters so sidebar counts stay useful
    const brandMap = new Map<string, number>();
    const categoryMap = new Map<string, number>();
    let minPoolPrice = Infinity;
    let maxPoolPrice = 0;

    for (const item of basePool) {
      if (item.brand) {
        brandMap.set(item.brand, (brandMap.get(item.brand) ?? 0) + 1);
      }
      categoryMap.set(
        item.categorySlug,
        (categoryMap.get(item.categorySlug) ?? 0) + 1
      );
      if (item.sellingPrice < minPoolPrice) minPoolPrice = item.sellingPrice;
      if (item.sellingPrice > maxPoolPrice) maxPoolPrice = item.sellingPrice;
    }

    const brandFacets: FacetBucket[] = Array.from(brandMap.entries()).map(
      ([value, count]) => ({ value, label: value, count })
    );
    const categoryFacets: FacetBucket[] = MOCK_CATEGORIES.map((cat) => ({
      value: cat.slug,
      label: cat.name,
      count: categoryMap.get(cat.slug) ?? 0,
    }));

    // Apply remaining filters
    let filtered = basePool;

    if (params.brands && params.brands.length > 0) {
      const selected = new Set(params.brands.map((b) => b.toLowerCase()));
      filtered = filtered.filter(
        (p) => p.brand && selected.has(p.brand.toLowerCase())
      );
    }

    if (typeof params.minPrice === "number") {
      filtered = filtered.filter((p) => p.sellingPrice >= params.minPrice!);
    }

    if (typeof params.maxPrice === "number") {
      filtered = filtered.filter((p) => p.sellingPrice <= params.maxPrice!);
    }

    if (typeof params.minRating === "number" && params.minRating > 0) {
      filtered = filtered.filter((p) => (p.rating ?? 0) >= params.minRating!);
    }

    if (params.inStockOnly) {
      filtered = filtered.filter((p) => p.stockStatus !== "out_of_stock");
    }

    // Sort
    const sort = params.sort ?? "featured";
    filtered.sort((a, b) => {
      switch (sort) {
        case "price_asc":
          return a.sellingPrice - b.sellingPrice;
        case "price_desc":
          return b.sellingPrice - a.sellingPrice;
        case "rating_desc":
          return (b.rating ?? 0) - (a.rating ?? 0);
        case "discount_desc":
          return (b.discountPercent ?? 0) - (a.discountPercent ?? 0);
        case "newest":
          return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
        case "featured":
        default:
          return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      }
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * pageSize;
    const items = filtered.slice(startIdx, startIdx + pageSize);

    return {
      items,
      total,
      page: safePage,
      pageSize,
      totalPages,
      facets: {
        brands: brandFacets,
        categories: categoryFacets,
        priceRange: {
          min: minPoolPrice === Infinity ? 0 : minPoolPrice,
          max: maxPoolPrice,
        },
      },
    };
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    return (
      MOCK_PRODUCTS.find((p) => p.slug === slug || p.id === slug) ?? null
    );
  }

  async getProductsByIds(ids: string[]): Promise<Product[]> {
    const idSet = new Set(ids);
    const byId = new Map(
      MOCK_PRODUCTS.filter((p) => idSet.has(p.id)).map((p) => [p.id, p])
    );
    return ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));
  }

  async getRelatedProducts(product: Product, limit = 6): Promise<Product[]> {
    if (product.relatedIds && product.relatedIds.length > 0) {
      const explicit = await this.getProductsByIds(product.relatedIds);
      if (explicit.length >= limit) return explicit.slice(0, limit);
      const rest = MOCK_PRODUCTS.filter(
        (p) => p.id !== product.id && !explicit.some((e) => e.id === p.id)
      );
      return [...explicit, ...rest].slice(0, limit);
    }
    return MOCK_PRODUCTS.filter((p) => p.id !== product.id).slice(0, limit);
  }

  async getSimilarProducts(product: Product, limit = 6): Promise<Product[]> {
    const sameCategory = MOCK_PRODUCTS.filter(
      (p) => p.id !== product.id && p.categorySlug === product.categorySlug
    );
    if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
    const others = MOCK_PRODUCTS.filter(
      (p) => p.id !== product.id && p.categorySlug !== product.categorySlug
    );
    return [...sameCategory, ...others].slice(0, limit);
  }

  async getFrequentlyBoughtTogether(product: Product): Promise<Product[]> {
    if (
      product.frequentlyBoughtWithIds &&
      product.frequentlyBoughtWithIds.length > 0
    ) {
      return this.getProductsByIds(product.frequentlyBoughtWithIds);
    }
    return MOCK_PRODUCTS.filter(
      (p) => p.id !== product.id && p.categorySlug !== product.categorySlug
    ).slice(0, 2);
  }

  async getComparableProducts(product: Product, limit = 4): Promise<Product[]> {
    if (product.comparableIds && product.comparableIds.length > 0) {
      const others = await this.getProductsByIds(product.comparableIds);
      return [product, ...others].slice(0, limit);
    }
    const sameCat = MOCK_PRODUCTS.filter(
      (p) => p.id !== product.id && p.categorySlug === product.categorySlug
    );
    return sameCat.length > 0 ? [product, ...sameCat].slice(0, limit) : [];
  }

  async getCategories(): Promise<CategoryInfo[]> {
    return MOCK_CATEGORIES;
  }

  async getBrands(): Promise<BrandInfo[]> {
    return MOCK_BRANDS;
  }

  async getDeals(): Promise<DealItem[]> {
    return MOCK_DEALS;
  }

  async getHeroSlides(): Promise<HeroSlide[]> {
    return MOCK_HERO_SLIDES;
  }
}

/**
 * Future Spring Boot REST API implementation.
 * Connects to /api/products, /api/categories, /api/brands without changing any UI component.
 */
export class HttpProductRepository implements ProductRepository {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  private async getJson<T>(path: string): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`);
    if (!res.ok) {
      throw new Error(`API error ${res.status} for ${path}`);
    }
    return (await res.json()) as T;
  }

  async queryProducts(
    params: ProductQueryParams
  ): Promise<PaginatedResult<Product>> {
    const search = new URLSearchParams();
    if (params.query) search.set("q", params.query);
    if (params.category && params.category !== "all") {
      search.set("category", params.category);
    }
    if (params.brands?.length) search.set("brands", params.brands.join(","));
    if (params.minPrice !== undefined)
      search.set("minPrice", String(params.minPrice));
    if (params.maxPrice !== undefined)
      search.set("maxPrice", String(params.maxPrice));
    if (params.minRating !== undefined)
      search.set("minRating", String(params.minRating));
    if (params.inStockOnly) search.set("inStockOnly", "true");
    if (params.sort) search.set("sort", params.sort);
    if (params.tag) search.set("tag", params.tag);
    search.set("page", String(params.page ?? 1));
    search.set("pageSize", String(params.pageSize ?? 24));
    return this.getJson<PaginatedResult<Product>>(
      `/api/products?${search.toString()}`
    );
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    return this.getJson<Product | null>(
      `/api/products/${encodeURIComponent(slug)}`
    );
  }

  async getProductsByIds(ids: string[]): Promise<Product[]> {
    if (!ids.length) return [];
    return this.getJson<Product[]>(
      `/api/products/batch?ids=${encodeURIComponent(ids.join(","))}`
    );
  }

  async getRelatedProducts(product: Product, limit = 6): Promise<Product[]> {
    return this.getJson<Product[]>(
      `/api/products/${encodeURIComponent(product.slug)}/related?limit=${limit}`
    );
  }

  async getSimilarProducts(product: Product, limit = 6): Promise<Product[]> {
    return this.getJson<Product[]>(
      `/api/products/${encodeURIComponent(product.slug)}/similar?limit=${limit}`
    );
  }

  async getFrequentlyBoughtTogether(product: Product): Promise<Product[]> {
    return this.getJson<Product[]>(
      `/api/products/${encodeURIComponent(product.slug)}/bundle`
    );
  }

  async getComparableProducts(product: Product, limit = 4): Promise<Product[]> {
    return this.getJson<Product[]>(
      `/api/products/${encodeURIComponent(product.slug)}/compare?limit=${limit}`
    );
  }

  async getCategories(): Promise<CategoryInfo[]> {
    return this.getJson<CategoryInfo[]>("/api/categories");
  }

  async getBrands(): Promise<BrandInfo[]> {
    return this.getJson<BrandInfo[]>("/api/brands");
  }

  async getDeals(): Promise<DealItem[]> {
    return this.getJson<DealItem[]>("/api/deals");
  }

  async getHeroSlides(): Promise<HeroSlide[]> {
    return this.getJson<HeroSlide[]>("/api/hero-slides");
  }
}

export const productRepository: ProductRepository = new MockProductRepository();

