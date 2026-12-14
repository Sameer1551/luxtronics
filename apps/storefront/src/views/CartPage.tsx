import {
  FeatherMinus,
  FeatherPlus,
  FeatherShoppingBag,
  FeatherTrash2,
} from "../components/icons";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { EmptyState } from "../components/ui/EmptyState";
import { Link, useNavigate } from "../router/Router";
import { useStore } from "../state/StoreContext";
import { FALLBACK_PRODUCT_IMAGE, formatINR } from "../utils/format";

export function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDiscount,
    shippingFee,
    cartTotal,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useStore();

  return (
    <div className="flex w-full flex-col gap-4 px-4 py-4 mobile:px-3">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Shopping Bag" }]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-['Bricolage_Grotesque'] text-[30px] font-[800] mobile:text-[24px]">
          Shopping Bag ({cartCount})
        </h1>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="cursor-pointer text-caption-bold text-subtext-color hover:text-ember"
          >
            Clear bag
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <EmptyState
          title="Your Luxtronics bag is empty"
          description="Browse rugged smartphones, studio ANC audio, wearables, and GaN chargers to add items."
          actionLabel="Continue shopping"
          actionTo="/category/all"
          icon={<FeatherShoppingBag className="h-6 w-6" />}
        />
      ) : (
        <div className="grid grid-cols-12 items-start gap-8 mobile:grid-cols-1">
          {/* Items List */}
          <div className="col-span-8 space-y-4 mobile:col-span-1">
            {cart.map((entry) => {
              const unitPrice =
                entry.product.sellingPrice + (entry.variant?.priceDelta ?? 0);
              return (
                <div
                  key={`${entry.product.id}-${entry.variant?.id ?? "std"}`}
                  className="flex gap-5 rounded-3xl border border-neutral-border bg-white p-5 mobile:gap-3 mobile:p-4"
                >
                  <Link
                    to={`/products/${entry.product.slug}`}
                    className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-neutral-50 p-2 mobile:h-20 mobile:w-20"
                  >
                    <img
                      src={
                        entry.product.images[0]?.url ?? FALLBACK_PRODUCT_IMAGE
                      }
                      alt={entry.product.shortTitle ?? entry.product.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                      className="h-full w-full object-contain"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/products/${entry.product.slug}`}
                          className="font-['Bricolage_Grotesque'] text-[18px] font-[700] text-default-font hover:text-brand-600"
                        >
                          {entry.product.title}
                        </Link>
                        {entry.variant && (
                          <p className="mt-0.5 text-caption text-subtext-color">
                            Variant: {entry.variant.label}
                          </p>
                        )}
                        <p className="mt-1 text-caption text-emerald-700 font-semibold">
                          {entry.product.deliveryEstimate}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="font-['Bricolage_Grotesque'] text-[20px] font-[800]">
                          {formatINR(unitPrice * entry.quantity)}
                        </div>
                        <div className="text-caption text-subtext-color">
                          {formatINR(unitPrice)} each
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-xl border border-neutral-border bg-neutral-50">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(
                              entry.product.id,
                              -1,
                              entry.variant?.id
                            )
                          }
                          aria-label="Decrease quantity"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center hover:bg-neutral-200 rounded-l-xl"
                        >
                          <FeatherMinus className="h-4 w-4" />
                        </button>
                        <span className="px-4 text-body-bold font-body-bold">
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
                          aria-label="Increase quantity"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center hover:bg-neutral-200 rounded-r-xl"
                        >
                          <FeatherPlus className="h-4 w-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(entry.product.id, entry.variant?.id)
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 text-caption-bold text-subtext-color hover:text-ember"
                      >
                        <FeatherTrash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <aside className="col-span-4 sticky top-28 rounded-3xl border border-neutral-border bg-white p-6 mobile:static mobile:col-span-1">
            <h2 className="font-['Bricolage_Grotesque'] text-[22px] font-[800]">
              Order Summary
            </h2>

            <div className="mt-4 space-y-3 border-b border-neutral-border pb-4 text-body">
              <div className="flex justify-between">
                <span className="text-subtext-color">
                  Subtotal ({cartCount} items)
                </span>
                <span className="font-semibold">{formatINR(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>MRP Discount Savings</span>
                  <span className="font-semibold">
                    -{formatINR(cartDiscount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-subtext-color">Shipping</span>
                <span className="font-semibold">
                  {shippingFee === 0 ? "Free" : formatINR(shippingFee)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="font-['Bricolage_Grotesque'] text-[18px] font-[800]">
                Total
              </span>
              <span className="font-['Bricolage_Grotesque'] text-[24px] font-[800]">
                {formatINR(cartTotal)}
              </span>
            </div>


            <button
              type="button"
              onClick={() => navigate("/checkout")}
              className="mt-5 w-full cursor-pointer rounded-xl bg-neutral-900 py-3.5 text-body-bold font-body-bold text-white transition-colors hover:bg-brand-600"
            >
              Proceed to Checkout
            </button>

            <Link
              to="/category/all"
              className="mt-3 block text-center text-caption-bold text-brand-600 hover:underline"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

