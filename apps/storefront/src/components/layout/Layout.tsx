import React, { useEffect, useState } from "react";
import {
  FeatherCheck,
  FeatherHeart,
  FeatherMapPin,
  FeatherMinus,
  FeatherPlus,
  FeatherShoppingBag,
  FeatherTrash2,
  FeatherX,
} from "../icons";
import { Link, useNavigate } from "../../router/Router";
import { productRepository } from "../../services/productRepository";
import { useStore } from "../../state/StoreContext";
import type { Product } from "../../types/product";
import { FALLBACK_PRODUCT_IMAGE, formatINR } from "../../utils/format";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    cart,
    cartCount,
    cartSubtotal,
    wishlistIds,
    savedPincode,
    bagDrawerOpen,
    wishlistDrawerOpen,
    pincodeModalOpen,
    bulkQuoteModalOpen,
    toastMessage,
    setBagDrawerOpen,
    setWishlistDrawerOpen,
    setPincodeModalOpen,
    setBulkQuoteModalOpen,
    updateCartQty,
    removeFromCart,
    addToCart,
    toggleWishlist,
    savePincode,
    showToast,
  } = useStore();

  const navigate = useNavigate();
  const [pincodeInput, setPincodeInput] = useState(savedPincode ?? "");
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [bulkForm, setBulkForm] = useState({
    company: "",
    email: "",
    quantity: "10-25 units",
    notes: "",
  });

  useEffect(() => {
    let cancelled = false;
    if (!wishlistDrawerOpen) return;
    productRepository.getProductsByIds(wishlistIds).then((items) => {
      if (!cancelled) setWishlistProducts(items);
    });
    return () => {
      cancelled = true;
    };
  }, [wishlistDrawerOpen, wishlistIds]);

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincodeInput.replace(/\D/g, "").slice(0, 6);
    if (cleaned.length !== 6) {
      showToast("Please enter a valid 6-digit Indian pincode");
      return;
    }
    savePincode(cleaned);
    setPincodeModalOpen(false);
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBulkQuoteModalOpen(false);
    setBulkForm({ company: "", email: "", quantity: "10-25 units", notes: "" });
    showToast("Bulk quote inquiry recorded (frontend preview)");
  };

  return (
    <div className="flex min-h-screen flex-col bg-default-background text-default-font">
      <SiteHeader />

      <main className="flex-1">{children}</main>

      <SiteFooter />

      {/* Bag Slide-Over Drawer */}
      {bagDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-default-background shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-border px-6 py-4">
              <div className="flex items-center gap-2">
                <FeatherShoppingBag className="h-5 w-5 text-brand-600" />
                <h2 className="font-['Bricolage_Grotesque'] text-[20px] font-[800]">
                  Shopping Bag ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBagDrawerOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-neutral-100 hover:bg-neutral-200"
                aria-label="Close bag"
              >
                <FeatherX className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-['Bricolage_Grotesque'] text-[18px] font-[700]">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-body text-subtext-color">
                    Explore rugged phones, audio gear, and wearables to add
                    items.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setBagDrawerOpen(false);
                      navigate("/category/all");
                    }}
                    className="mt-5 cursor-pointer rounded-xl bg-neutral-900 px-5 py-2.5 text-body-bold text-white"
                  >
                    Browse catalogue
                  </button>
                </div>
              ) : (
                cart.map((entry) => (
                  <div
                    key={`${entry.product.id}-${entry.variant?.id ?? "std"}`}
                    className="flex gap-3 rounded-2xl border border-neutral-border bg-white p-3"
                  >
                    <img
                      src={
                        entry.product.images[0]?.url ?? FALLBACK_PRODUCT_IMAGE
                      }
                      alt={entry.product.shortTitle ?? entry.product.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                      className="h-20 w-20 rounded-xl bg-neutral-50 object-contain p-1.5"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${entry.product.slug}`}
                        onClick={() => setBagDrawerOpen(false)}
                        className="block truncate text-body-bold font-body-bold text-default-font hover:text-brand-600"
                      >
                        {entry.product.shortTitle ?? entry.product.title}
                      </Link>
                      {entry.variant && (
                        <p className="text-caption text-subtext-color">
                          {entry.variant.label}
                        </p>
                      )}
                      <p className="mt-1 font-['Bricolage_Grotesque'] text-[16px] font-[800]">
                        {formatINR(
                          entry.product.sellingPrice +
                            (entry.variant?.priceDelta ?? 0)
                        )}
                      </p>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-neutral-border bg-neutral-50">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(
                                entry.product.id,
                                -1,
                                entry.variant?.id
                              )
                            }
                            className="flex h-7 w-7 cursor-pointer items-center justify-center hover:bg-neutral-200"
                            aria-label="Decrease quantity"
                          >
                            <FeatherMinus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2.5 text-caption-bold font-caption-bold">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(
                                entry.product.id,
                                1,
                                entry.variant?.id
                              )
                            }
                            className="flex h-7 w-7 cursor-pointer items-center justify-center hover:bg-neutral-200"
                            aria-label="Increase quantity"
                          >
                            <FeatherPlus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(entry.product.id, entry.variant?.id)
                          }
                          className="cursor-pointer p-1 text-neutral-400 hover:text-ember"
                          aria-label="Remove item"
                        >
                          <FeatherTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-neutral-border bg-white p-6">
                <div className="flex items-center justify-between text-body">
                  <span className="text-subtext-color">Subtotal</span>
                  <span className="font-['Bricolage_Grotesque'] text-[20px] font-[800]">
                    {formatINR(cartSubtotal)}
                  </span>
                </div>
                <p className="mt-1 text-caption text-subtext-color">
                  Shipping and delivery range are confirmed before you pay.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setBagDrawerOpen(false);
                      navigate("/cart");
                    }}
                    className="cursor-pointer rounded-xl border border-neutral-border bg-white py-3 text-body-bold font-body-bold text-default-font hover:bg-neutral-50"
                  >
                    View Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBagDrawerOpen(false);
                      navigate("/checkout");
                    }}
                    className="cursor-pointer rounded-xl bg-neutral-900 py-3 text-body-bold font-body-bold text-white hover:bg-brand-600"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Wishlist Drawer */}
      {wishlistDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-default-background shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-border px-6 py-4">
              <div className="flex items-center gap-2">
                <FeatherHeart className="h-5 w-5 text-ember" />
                <h2 className="font-['Bricolage_Grotesque'] text-[20px] font-[800]">
                  Saved Wishlist ({wishlistIds.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWishlistDrawerOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-neutral-100"
                aria-label="Close wishlist"
              >
                <FeatherX className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-6">
              {wishlistProducts.length === 0 ? (
                <p className="py-12 text-center text-body text-subtext-color">
                  No saved items yet. Tap the heart icon on any product to save
                  it here.
                </p>
              ) : (
                wishlistProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-3 rounded-2xl border border-neutral-border bg-white p-3"
                  >
                    <img
                      src={product.images[0]?.url ?? FALLBACK_PRODUCT_IMAGE}
                      alt={product.shortTitle ?? product.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                      className="h-16 w-16 rounded-xl bg-neutral-50 object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${product.slug}`}
                        onClick={() => setWishlistDrawerOpen(false)}
                        className="block truncate text-body-bold font-body-bold hover:text-brand-600"
                      >
                        {product.shortTitle ?? product.title}
                      </Link>
                      <p className="font-['Bricolage_Grotesque'] text-[16px] font-[800]">
                        {formatINR(product.sellingPrice)}
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(product, 1)}
                          className="cursor-pointer rounded-lg bg-neutral-900 px-3 py-1 text-caption-bold text-white"
                        >
                          Move to bag
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product)}
                          className="cursor-pointer rounded-lg border border-neutral-border px-2.5 py-1 text-caption text-subtext-color hover:text-ember"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-neutral-border bg-white p-4">
              <button
                type="button"
                onClick={() => {
                  setWishlistDrawerOpen(false);
                  navigate("/wishlist");
                }}
                className="w-full cursor-pointer rounded-xl border border-neutral-border py-2.5 text-body-bold hover:bg-neutral-50"
              >
                Open Full Wishlist Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pincode Modal */}
      {pincodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FeatherMapPin className="h-5 w-5 text-brand-600" />
                <h3 className="font-['Bricolage_Grotesque'] text-[20px] font-[800]">
                  Choose delivery location
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPincodeModalOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-neutral-100"
              >
                <FeatherX className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-body text-subtext-color">
              Enter a 6-digit Indian pincode to preview estimated delivery
              timelines.
            </p>
            <form onSubmit={handlePincodeSubmit} className="mt-4 flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value)}
                placeholder="e.g. 560001"
                className="flex-1 rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-neutral-900 px-5 py-2.5 text-body-bold text-white hover:bg-brand-600"
              >
                Apply
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Quote Modal */}
      {bulkQuoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-['Bricolage_Grotesque'] text-[22px] font-[800]">
                Request B2B / Bulk Quote
              </h3>
              <button
                type="button"
                onClick={() => setBulkQuoteModalOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-neutral-100"
              >
                <FeatherX className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-body text-subtext-color">
              Enterprise rugged device fleets, GST input tax credit invoices,
              and volume pricing.
            </p>
            <form onSubmit={handleBulkSubmit} className="mt-4 space-y-3">
              <input
                required
                type="text"
                value={bulkForm.company}
                onChange={(e) =>
                  setBulkForm({ ...bulkForm, company: e.target.value })
                }
                placeholder="Company / Organization name"
                className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <input
                required
                type="email"
                value={bulkForm.email}
                onChange={(e) =>
                  setBulkForm({ ...bulkForm, email: e.target.value })
                }
                placeholder="Work email"
                className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <select
                value={bulkForm.quantity}
                onChange={(e) =>
                  setBulkForm({ ...bulkForm, quantity: e.target.value })
                }
                className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              >
                <option value="10-25 units">10–25 units</option>
                <option value="25-100 units">25–100 units</option>
                <option value="100+ units">100+ units</option>
              </select>
              <textarea
                rows={3}
                value={bulkForm.notes}
                onChange={(e) =>
                  setBulkForm({ ...bulkForm, notes: e.target.value })
                }
                placeholder="Target models or deployment requirements"
                className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-neutral-900 py-3 text-body-bold text-white hover:bg-brand-600"
              >
                Submit Inquiry (Preview)
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-neutral-900 px-4 py-3 text-body-bold text-white shadow-xl"
        >
          <FeatherCheck className="h-4 w-4 text-lime" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

