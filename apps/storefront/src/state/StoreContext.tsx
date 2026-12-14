import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MOCK_PRODUCTS } from "../mocks/products";
import type {
  CartItem,
  Order,
  PaymentMethodType,
  ShippingAddress,
  UserProfile,
} from "../types/commerce";
import type { Product, ProductReview, ProductVariant } from "../types/product";

const STORAGE_KEY = "luxtronics_store_v2";

interface PersistedState {
  cart: CartItem[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  savedPincode: string | null;
  user: UserProfile | null;
  orders: Order[];
  userReviews: ProductReview[];
}

function loadInitialState(): PersistedState {
  const defaults: PersistedState = {
    cart: [
      { product: MOCK_PRODUCTS[0], quantity: 1 },
      { product: MOCK_PRODUCTS[7], quantity: 1 },
    ],
    wishlistIds: ["ulefone-rugking-2-pro"],
    recentlyViewedIds: ["tank-x", "aura-ring", "doogee-hyper-7"],
    savedPincode: null,
    user: null,
    orders: [],
    userReviews: [],
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      cart: Array.isArray(parsed.cart) ? parsed.cart : defaults.cart,
      wishlistIds: Array.isArray(parsed.wishlistIds)
        ? parsed.wishlistIds
        : defaults.wishlistIds,
      recentlyViewedIds: Array.isArray(parsed.recentlyViewedIds)
        ? parsed.recentlyViewedIds
        : defaults.recentlyViewedIds,
      savedPincode: parsed.savedPincode ?? null,
      user: parsed.user ?? null,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      userReviews: Array.isArray(parsed.userReviews) ? parsed.userReviews : [],
    };
  } catch {
    return defaults;
  }
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartMrpTotal: number;
  cartDiscount: number;
  shippingFee: number;
  cartTotal: number;
  wishlistIds: string[];
  recentlyViewedIds: string[];
  savedPincode: string | null;
  user: UserProfile | null;
  orders: Order[];
  bagDrawerOpen: boolean;
  wishlistDrawerOpen: boolean;
  pincodeModalOpen: boolean;
  bulkQuoteModalOpen: boolean;
  toastMessage: string | null;

  setBagDrawerOpen: (open: boolean) => void;
  setWishlistDrawerOpen: (open: boolean) => void;
  setPincodeModalOpen: (open: boolean) => void;
  setBulkQuoteModalOpen: (open: boolean) => void;
  showToast: (message: string) => void;

  addToCart: (
    product: Product,
    quantity?: number,
    variant?: ProductVariant
  ) => void;
  updateCartQty: (
    productId: string,
    delta: number,
    variantId?: string
  ) => void;
  removeFromCart: (productId: string, variantId?: string) => void;
  clearCart: () => void;

  toggleWishlist: (product: Product) => void;
  isWishlisted: (productId: string) => boolean;
  recordProductView: (productId: string) => void;
  savePincode: (pincode: string) => void;

  signInDemo: (name: string, email: string) => void;
  signOut: () => void;
  addSavedAddress: (address: ShippingAddress) => void;

  placeSimulatedOrder: (
    address: ShippingAddress,
    paymentMethod: PaymentMethodType
  ) => Order;

  getReviewsForProduct: (productId: string) => ProductReview[];
  submitProductReview: (
    review: Omit<ProductReview, "id" | "createdAt" | "verifiedPurchase" | "helpfulCount">
  ) => ProductReview;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [bagDrawerOpen, setBagDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [pincodeModalOpen, setPincodeModalOpen] = useState(false);
  const [bulkQuoteModalOpen, setBulkQuoteModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, variant?: ProductVariant) => {
      setState((prev) => {
        const idx = prev.cart.findIndex(
          (item) =>
            item.product.id === product.id &&
            (item.variant?.id ?? "") === (variant?.id ?? "")
        );
        if (idx >= 0) {
          const nextCart = prev.cart.map((item, i) =>
            i === idx ? { ...item, quantity: item.quantity + quantity } : item
          );
          return { ...prev, cart: nextCart };
        }
        return {
          ...prev,
          cart: [...prev.cart, { product, variant, quantity }],
        };
      });
      showToast(`Added ${product.shortTitle ?? product.title} to bag`);
    },
    [showToast]
  );

  const updateCartQty = useCallback(
    (productId: string, delta: number, variantId?: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart
          .map((item) =>
            item.product.id === productId &&
            (item.variant?.id ?? "") === (variantId ?? "")
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0),
      }));
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, variantId?: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter(
          (item) =>
            !(
              item.product.id === productId &&
              (item.variant?.id ?? "") === (variantId ?? "")
            )
        ),
      }));
    },
    []
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setState((prev) => {
        const exists = prev.wishlistIds.includes(product.id);
        const nextIds = exists
          ? prev.wishlistIds.filter((id) => id !== product.id)
          : [product.id, ...prev.wishlistIds];
        return { ...prev, wishlistIds: nextIds };
      });
      showToast(
        state.wishlistIds.includes(product.id)
          ? "Removed from wishlist"
          : "Saved to wishlist"
      );
    },
    [showToast, state.wishlistIds]
  );

  const isWishlisted = useCallback(
    (productId: string) => state.wishlistIds.includes(productId),
    [state.wishlistIds]
  );

  const recordProductView = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      recentlyViewedIds: [
        productId,
        ...prev.recentlyViewedIds.filter((id) => id !== productId),
      ].slice(0, 10),
    }));
  }, []);

  const savePincode = useCallback(
    (pincode: string) => {
      setState((prev) => ({ ...prev, savedPincode: pincode }));
      showToast(`Delivery location updated to ${pincode}`);
    },
    [showToast]
  );

  const signInDemo = useCallback(
    (name: string, email: string) => {
      setState((prev) => ({
        ...prev,
        user: {
          id: "usr-local-preview",
          name: name.trim() || "Luxtronics Member",
          email: email.trim(),
          savedAddresses: prev.user?.savedAddresses ?? [],
        },
      }));
      showToast(`Signed in as ${name.trim() || email.trim()}`);
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, user: null }));
    showToast("Signed out");
  }, [showToast]);

  const addSavedAddress = useCallback((address: ShippingAddress) => {
    setState((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          savedAddresses: [address, ...prev.user.savedAddresses],
        },
      };
    });
  }, []);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotal = useMemo(
    () =>
      state.cart.reduce(
        (sum, item) =>
          sum +
          (item.product.sellingPrice + (item.variant?.priceDelta ?? 0)) *
            item.quantity,
        0
      ),
    [state.cart]
  );

  const cartMrpTotal = useMemo(
    () =>
      state.cart.reduce(
        (sum, item) =>
          sum +
          ((item.product.mrpPrice ?? item.product.sellingPrice) +
            (item.variant?.priceDelta ?? 0)) *
            item.quantity,
        0
      ),
    [state.cart]
  );

  const cartDiscount = Math.max(0, cartMrpTotal - cartSubtotal);
  const shippingFee = cartSubtotal === 0 || cartSubtotal >= 999 ? 0 : 79;
  const cartTotal = cartSubtotal + shippingFee;

  const placeSimulatedOrder = useCallback(
    (address: ShippingAddress, paymentMethod: PaymentMethodType): Order => {
      const orderId = `LUX-${Math.floor(100000 + Math.random() * 900000)}`;
      const newOrder: Order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        status: "simulated_placed",
        items: state.cart.map((item) => ({
          productId: item.product.id,
          slug: item.product.slug,
          title: item.product.shortTitle ?? item.product.title,
          image: item.product.images[0]?.url ?? "",
          variantLabel: item.variant?.label,
          unitPrice:
            item.product.sellingPrice + (item.variant?.priceDelta ?? 0),
          quantity: item.quantity,
        })),
        subtotal: cartSubtotal,
        discount: cartDiscount,
        shippingFee,
        total: cartTotal,
        shippingAddress: address,
        paymentMethod,
        deliveryEstimate: "Estimated 3–5 business days (Preview simulation)",
        isFrontendSimulation: true,
      };

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        cart: [],
      }));
      return newOrder;
    },
    [cartDiscount, cartSubtotal, cartTotal, shippingFee, state.cart]
  );

  const getReviewsForProduct = useCallback(
    (productId: string) =>
      state.userReviews.filter((r) => r.productId === productId),
    [state.userReviews]
  );

  const submitProductReview = useCallback(
    (
      review: Omit<
        ProductReview,
        "id" | "createdAt" | "verifiedPurchase" | "helpfulCount"
      >
    ): ProductReview => {
      const created: ProductReview = {
        ...review,
        id: `rev-${Date.now()}`,
        createdAt: new Date().toISOString(),
        verifiedPurchase: false,
        helpfulCount: 0,
      };
      setState((prev) => ({
        ...prev,
        userReviews: [created, ...prev.userReviews],
      }));
      showToast("Thank you! Your review has been saved locally.");
      return created;
    },
    [showToast]
  );

  const value: StoreContextValue = {
    cart: state.cart,
    cartCount,
    cartSubtotal,
    cartMrpTotal,
    cartDiscount,
    shippingFee,
    cartTotal,
    wishlistIds: state.wishlistIds,
    recentlyViewedIds: state.recentlyViewedIds,
    savedPincode: state.savedPincode,
    user: state.user,
    orders: state.orders,
    bagDrawerOpen,
    wishlistDrawerOpen,
    pincodeModalOpen,
    bulkQuoteModalOpen,
    toastMessage,
    setBagDrawerOpen,
    setWishlistDrawerOpen,
    setPincodeModalOpen,
    setBulkQuoteModalOpen,
    showToast,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    recordProductView,
    savePincode,
    signInDemo,
    signOut,
    addSavedAddress,
    placeSimulatedOrder,
    getReviewsForProduct,
    submitProductReview,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}

