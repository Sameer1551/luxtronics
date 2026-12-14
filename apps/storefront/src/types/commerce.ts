import type { Product, ProductVariant } from "./product";

export interface CartItem {
  product: Product;
  variant?: ProductVariant;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export type PaymentMethodType = "upi" | "card" | "netbanking";

export interface OrderItem {
  productId: string;
  slug: string;
  title: string;
  image: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus =
  | "simulated_placed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethodType;
  deliveryEstimate: string;
  isFrontendSimulation: true;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  defaultPincode?: string;
  savedAddresses: ShippingAddress[];
}

