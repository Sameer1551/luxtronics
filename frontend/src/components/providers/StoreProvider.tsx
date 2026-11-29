"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ALL_DEMO_PRODUCTS } from "@/data/demoProducts";
import type { Product } from "@/types/product";

export interface CartItem {
  productId: number;
  variantId?: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: number[];
  recentlyViewed: number[];
  cartCount: number;
  wishlistCount: number;
  cartSubtotal: number;
  addToCart: (
    product: Product,
    quantity?: number,
    variant?: { id: string; label: string; priceDelta?: number }
  ) => void;
  removeFromCart: (productId: number, variantId?: string) => void;
  updateCartQuantity: (
    productId: number,
    quantity: number,
    variantId?: string
  ) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  recordRecentlyViewed: (productId: number) => void;
}

const CART_KEY = "luxtronics_demo_cart";
const WISHLIST_KEY = "luxtronics_demo_wishlist";
const RECENT_KEY = "luxtronics_demo_recent";
const STORE_EVENT = "luxtronics-store-change";

const StoreContext = createContext<StoreContextValue | null>(null);

const EMPTY_RAW = "[]";

function subscribeStore(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

function readRaw(key: string): string {
  if (typeof window === "undefined") return EMPTY_RAW;
  return window.localStorage.getItem(key) ?? EMPTY_RAW;
}

function writeRaw(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(STORE_EVENT));
}

function parseArray<T>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const cartRaw = useSyncExternalStore(
    subscribeStore,
    () => readRaw(CART_KEY),
    () => EMPTY_RAW
  );
  const wishlistRaw = useSyncExternalStore(
    subscribeStore,
    () => readRaw(WISHLIST_KEY),
    () => EMPTY_RAW
  );
  const recentRaw = useSyncExternalStore(
    subscribeStore,
    () => readRaw(RECENT_KEY),
    () => EMPTY_RAW
  );

  const cart = useMemo(() => parseArray<CartItem>(cartRaw), [cartRaw]);
  const wishlist = useMemo(() => parseArray<number>(wishlistRaw), [wishlistRaw]);
  const recentlyViewed = useMemo(() => parseArray<number>(recentRaw), [recentRaw]);

  const addToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      variant?: { id: string; label: string; priceDelta?: number }
    ) => {
      const current = parseArray<CartItem>(readRaw(CART_KEY));
      const unitPrice = product.sellingPrice + (variant?.priceDelta ?? 0);
      const idx = current.findIndex(
        (item) =>
          item.productId === product.id && item.variantId === variant?.id
      );
      const next =
        idx >= 0
          ? current.map((item, i) =>
              i === idx
                ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
                : item
            )
          : [
              ...current,
              {
                productId: product.id,
                variantId: variant?.id,
                variantLabel: variant?.label,
                unitPrice,
                quantity: Math.max(1, Math.min(20, quantity)),
              },
            ];
      writeRaw(CART_KEY, next);
    },
    []
  );

  const removeFromCart = useCallback((productId: number, variantId?: string) => {
    const current = parseArray<CartItem>(readRaw(CART_KEY));
    const next = current.filter(
      (item) => !(item.productId === productId && item.variantId === variantId)
    );
    writeRaw(CART_KEY, next);
  }, []);

  const updateCartQuantity = useCallback(
    (productId: number, quantity: number, variantId?: string) => {
      if (quantity <= 0) {
        removeFromCart(productId, variantId);
        return;
      }
      const current = parseArray<CartItem>(readRaw(CART_KEY));
      const next = current.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? { ...item, quantity: Math.min(20, quantity) }
          : item
      );
      writeRaw(CART_KEY, next);
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => writeRaw(CART_KEY, []), []);

  const toggleWishlist = useCallback((productId: number) => {
    const current = parseArray<number>(readRaw(WISHLIST_KEY));
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    writeRaw(WISHLIST_KEY, next);
  }, []);

  const isInWishlist = useCallback(
    (productId: number) => wishlist.includes(productId),
    [wishlist]
  );

  const recordRecentlyViewed = useCallback((productId: number) => {
    const current = parseArray<number>(readRaw(RECENT_KEY));
    if (current[0] === productId) return;
    const next = [productId, ...current.filter((id) => id !== productId)].slice(
      0,
      4
    );
    writeRaw(RECENT_KEY, next);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const wishlistCount = wishlist.length;

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const product = ALL_DEMO_PRODUCTS.find((p) => p.id === item.productId);
        const price = item.unitPrice ?? product?.sellingPrice ?? 0;
        return sum + price * item.quantity;
      }, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      recentlyViewed,
      cartCount,
      wishlistCount,
      cartSubtotal,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      recordRecentlyViewed,
    }),
    [
      cart,
      wishlist,
      recentlyViewed,
      cartCount,
      wishlistCount,
      cartSubtotal,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      recordRecentlyViewed,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
