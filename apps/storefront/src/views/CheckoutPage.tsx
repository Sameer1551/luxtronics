import React, { useState } from "react";
import {
  FeatherCreditCard,
  FeatherLandmark,
  FeatherLock,
  FeatherQrCode,
  FeatherTruck,
} from "../components/icons";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { EmptyState } from "../components/ui/EmptyState";
import { useNavigate } from "../router/Router";
import { useStore } from "../state/StoreContext";
import type { PaymentMethodType, ShippingAddress } from "../types/commerce";
import { FALLBACK_PRODUCT_IMAGE, formatINR } from "../utils/format";

const PAYMENT_OPTIONS: {
  id: PaymentMethodType;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "upi",
    label: "UPI (GPay, PhonePe, BHIM)",
    desc: "Instant UPI intent (simulated in frontend preview)",
    icon: <FeatherQrCode className="h-5 w-5 text-brand-600" />,
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    desc: "Visa, Mastercard, RuPay",
    icon: <FeatherCreditCard className="h-5 w-5 text-brand-600" />,
  },
  {
    id: "netbanking",
    label: "NetBanking",
    desc: "Major Indian banks",
    icon: <FeatherLandmark className="h-5 w-5 text-brand-600" />,
  },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    shippingFee,
    cartTotal,
    user,
    savedPincode,
    placeSimulatedOrder,
  } = useStore();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: user?.name ?? "",
    phone: user?.phone ?? "",
    email: user?.email ?? "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: savedPincode ?? "",
    landmark: "",
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("upi");

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-8 mobile:px-4">
        <EmptyState
          title="Your bag is empty"
          description="Add products to your bag before proceeding to checkout."
          actionLabel="Explore products"
          actionTo="/category/all"
        />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order = placeSimulatedOrder(address, paymentMethod);
    navigate(`/order-confirmed/${order.id}`);
  };

  return (
    <div className="flex w-full flex-col gap-4 px-4 py-4 mobile:px-3">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Bag", to: "/cart" },
          { label: "Checkout" },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-['Bricolage_Grotesque'] text-[30px] font-[800] mobile:text-[24px]">
          Checkout
        </h1>
        <span className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-white px-3.5 py-1.5 text-caption-bold text-default-font">
          <FeatherLock className="h-4 w-4 text-emerald-700" />
          Frontend Preview Interface
        </span>
      </div>

      {/* Explicit Frontend-Only Notice */}
      <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-body text-amber-900">
        <strong>Preview Mode:</strong> This checkout interface demonstrates
        customer details, shipping address, payment selection, and order
        confirmation. No real payment is charged and no backend/supplier order
        is created until Spring Boot + payment gateway integration is connected.
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-12 items-start gap-8 mobile:grid-cols-1"
      >
        {/* Left: Customer, Address & Payment */}
        <div className="col-span-8 space-y-6 mobile:col-span-1">
          {/* Customer & Shipping Address */}
          <section className="rounded-3xl border border-neutral-border bg-white p-6">
            <h2 className="font-['Bricolage_Grotesque'] text-[20px] font-[800]">
              1. Customer & Shipping Address
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4 mobile:grid-cols-1">
              <input
                required
                type="text"
                value={address.fullName}
                onChange={(e) =>
                  setAddress({ ...address, fullName: e.target.value })
                }
                placeholder="Full name *"
                className="rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <input
                required
                type="tel"
                value={address.phone}
                onChange={(e) =>
                  setAddress({ ...address, phone: e.target.value })
                }
                placeholder="Mobile number (10 digits) *"
                className="rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <input
                required
                type="email"
                value={address.email}
                onChange={(e) =>
                  setAddress({ ...address, email: e.target.value })
                }
                placeholder="Email for invoice & tracking *"
                className="col-span-2 rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none mobile:col-span-1"
              />
              <input
                required
                type="text"
                value={address.addressLine1}
                onChange={(e) =>
                  setAddress({ ...address, addressLine1: e.target.value })
                }
                placeholder="Flat, House no., Building, Street *"
                className="col-span-2 rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none mobile:col-span-1"
              />
              <input
                type="text"
                value={address.addressLine2}
                onChange={(e) =>
                  setAddress({ ...address, addressLine2: e.target.value })
                }
                placeholder="Area, Colony, Sector (Optional)"
                className="col-span-2 rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none mobile:col-span-1"
              />
              <input
                required
                type="text"
                value={address.city}
                onChange={(e) =>
                  setAddress({ ...address, city: e.target.value })
                }
                placeholder="City *"
                className="rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <input
                required
                type="text"
                value={address.state}
                onChange={(e) =>
                  setAddress({ ...address, state: e.target.value })
                }
                placeholder="State *"
                className="rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <input
                required
                type="text"
                maxLength={6}
                value={address.pincode}
                onChange={(e) =>
                  setAddress({ ...address, pincode: e.target.value })
                }
                placeholder="6-digit Pincode *"
                className="rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
              <input
                type="text"
                value={address.landmark}
                onChange={(e) =>
                  setAddress({ ...address, landmark: e.target.value })
                }
                placeholder="Landmark (Optional)"
                className="rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
              />
            </div>
          </section>

          {/* Delivery Info */}
          <section className="rounded-3xl border border-neutral-border bg-white p-6">
            <h2 className="font-['Bricolage_Grotesque'] text-[20px] font-[800]">
              2. Delivery Information
            </h2>
            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50/50 p-4">
              <FeatherTruck className="h-5 w-5 text-brand-600" />
              <div>
                <p className="text-body-bold font-body-bold">
                  Courier delivery
                </p>
                <p className="text-caption text-subtext-color">
                  Delivery range and shipping fee are confirmed before you pay.
                </p>
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-3xl border border-neutral-border bg-white p-6">
            <h2 className="font-['Bricolage_Grotesque'] text-[20px] font-[800]">
              3. Payment Method
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 mobile:grid-cols-1">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                      selected
                        ? "border-brand-600 bg-brand-50/50"
                        : "border-neutral-border hover:bg-neutral-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selected}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="mt-1 accent-brand-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 font-semibold text-default-font">
                        {opt.icon}
                        <span>{opt.label}</span>
                      </div>
                      <p className="mt-0.5 text-caption text-subtext-color">
                        {opt.desc}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="col-span-4 sticky top-28 rounded-3xl border border-neutral-border bg-white p-6 mobile:static mobile:col-span-1">
          <h2 className="font-['Bricolage_Grotesque'] text-[22px] font-[800]">
            Order Summary
          </h2>

          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto border-b border-neutral-border pb-4">
            {cart.map((entry) => (
              <div
                key={`${entry.product.id}-${entry.variant?.id ?? "std"}`}
                className="flex items-center gap-3"
              >
                <img
                  src={entry.product.images[0]?.url ?? FALLBACK_PRODUCT_IMAGE}
                  alt={entry.product.shortTitle ?? entry.product.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="h-12 w-12 rounded-lg bg-neutral-50 object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-caption-bold">
                    {entry.product.shortTitle ?? entry.product.title}
                  </p>
                  <p className="text-[11px] text-subtext-color">
                    Qty: {entry.quantity}
                  </p>
                </div>
                <span className="text-caption-bold">
                  {formatINR(
                    (entry.product.sellingPrice +
                      (entry.variant?.priceDelta ?? 0)) *
                      entry.quantity
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2.5 border-b border-neutral-border pb-4 text-body">
            <div className="flex justify-between">
              <span className="text-subtext-color">Subtotal</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Savings</span>
                <span>-{formatINR(cartDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-subtext-color">Shipping</span>
              <span>{shippingFee === 0 ? "Free" : formatINR(shippingFee)}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="font-['Bricolage_Grotesque'] text-[18px] font-[800]">
              Order Total
            </span>
            <span className="font-['Bricolage_Grotesque'] text-[24px] font-[800]">
              {formatINR(cartTotal)}
            </span>
          </div>

          <button
            type="submit"
            className="mt-5 w-full cursor-pointer rounded-xl bg-neutral-900 py-3.5 text-body-bold font-body-bold text-white transition-colors hover:bg-brand-600"
          >
            Simulate Order Confirmation
          </button>
        </aside>
      </form>
    </div>
  );
}

