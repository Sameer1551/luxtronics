export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "preorder";

export type CategorySlug =
  | "all"
  | "rugged-phones"
  | "audio-devices"
  | "smart-wearables"
  | "charging-gear";

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  priceDelta?: number;
  stockStatus: StockStatus;
  swatchHex?: string;
}

export interface ProductSpecification {
  group: string;
  label: string;
  value: string;
  comparableKey?: string;
}

export interface ProductQnA {
  id: string;
  question: string;
  answer: string;
  askedBy?: string;
  answeredBy?: string;
  answeredAt?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
}

export interface ManufacturerInfo {
  name: string;
  countryOfOrigin?: string;
  importer?: string;
  warrantySummary?: string;
  modelNumber?: string;
}

export interface Product {
  id: string;
  supplierProductId: string; // Maps to Sunsky itemNo
  sku: string;
  slug: string;
  title: string;
  shortTitle?: string;
  brand?: string;
  categorySlug: Exclude<CategorySlug, "all">;
  categoryName: string;
  description: string;
  highlights: string[];
  features: string[];
  specifications: ProductSpecification[];
  images: ProductImage[];
  variants?: ProductVariant[];
  supplierPriceUsd?: number;
  sellingPrice: number;
  mrpPrice?: number;
  discountPercent?: number;
  discountLabel?: string;
  stockStatus: StockStatus;
  deliveryEstimate: string;
  badge?: string;
  badgeTone?: "dark" | "lime" | "ember";
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isTrending?: boolean;
  manufacturer?: ManufacturerInfo;
  qna?: ProductQnA[];
  relatedIds?: string[];
  frequentlyBoughtWithIds?: string[];
  comparableIds?: string[];
}

export type ProductSortOption =
  | "featured"
  | "price_asc"
  | "price_desc"
  | "rating_desc"
  | "newest"
  | "discount_desc";

export interface ProductQueryParams {
  query?: string;
  category?: CategorySlug;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
  tag?: "featured" | "bestSeller" | "newArrival" | "trending" | "deals";
}

export interface FacetBucket {
  value: string;
  label: string;
  count: number;
}

export interface ProductFacets {
  brands: FacetBucket[];
  categories: FacetBucket[];
  priceRange: { min: number; max: number };
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets?: ProductFacets;
}

export interface CategoryInfo {
  slug: Exclude<CategorySlug, "all">;
  name: string;
  description: string;
  heroTagline: string;
  productCount: number;
}

export interface BrandInfo {
  name: string;
  slug: string;
  tagline: string;
  description: string;
}

export interface HeroSlide {
  id: string;
  productSlug: string;
  pillText: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  sellingPrice: number;
  mrpPrice: number;
  discountLabel: string;
  image: string;
  metricValue: string;
  metricLabel: string;
  ratingText?: string;
}

export interface DealItem {
  id: string;
  productSlug: string;
  title: string;
  sellingPrice: number;
  mrpPrice: number;
  discountLabel: string;
  image: string;
}

