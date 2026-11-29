export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "DEMO";

export type CurrencyCode = "INR" | "USD";

export type ProductCategory =
  | "Rugged Smartphones"
  | "Audio Devices"
  | "Smart Wearables"
  | "Charging Accessories"
  | "Electronics Accessories";

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  skuSuffix: string;
  attributes?: Record<string, string>;
  swatchHex?: string;
  priceDelta?: number;
  availability?: StockStatus;
  images?: string[];
}

export interface ProductFAQ {
  question: string;
  answer: string;
}

export interface ProductReview {
  id: string;
  productId: number;
  author: string;
  title: string;
  content: string;
  rating: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  isDemo: true;
}

export interface ReviewSummary {
  averageRating: number;
  totalCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  isDemo: true;
}

export interface Product {
  id: number;
  slug: string;
  supplierItemNo: string;
  name: string;
  brand: string;
  category: ProductCategory;
  description: string;
  supplierPrice: number;
  sellingPrice: number;
  currency: CurrencyCode;
  stockStatus: StockStatus;
  images: string[];
  featured: boolean;
  isNewArrival?: boolean;
  popularityScore: number;
  badge?: string;
  highlights: string[];
  specs: ProductSpec[];
  variants?: ProductVariant[];
  boxContents: string[];
  compatibility?: string[];
  warrantyInfo?: string;
  shippingInfo?: string;
  faqs?: ProductFAQ[];
  reviews?: ProductReview[];
  reviewSummary?: ReviewSummary;
  isDemo: boolean;
}

export type ProductSortOption =
  | "featured"
  | "price,asc"
  | "price,desc"
  | "popular"
  | "name,asc";

export interface ProductQueryParams {
  page?: number;
  size?: number;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSortOption;
  q?: string;
  featured?: boolean;
  newArrival?: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
