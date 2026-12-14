import { useEffect, useState } from "react";
import {
  FeatherHeart,
  FeatherMapPin,
  FeatherPackage,
  FeatherUser,
} from "../components/icons";
import { ProductGrid } from "../components/product/ProductGrid";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { EmptyState } from "../components/ui/EmptyState";
import { ProductGridSkeleton } from "../components/ui/Skeleton";
import { Link, useNavigate } from "../router/Router";
import { productRepository } from "../services/productRepository";
import { useStore } from "../state/StoreContext";
import type { Product } from "../types/product";
import { FALLBACK_PRODUCT_IMAGE, formatINR } from "../utils/format";

export function AccountPage() {
  const navigate = useNavigate();
  const { user, signOut, orders, wishlistIds, savedPincode, setPincodeModalOpen } =
    useStore();

  if (!user) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-12 mobile:px-4">
        <EmptyState
          title="Sign in to view your account"
          description="Access your saved wishlist, delivery pincode preferences, and order history."
          actionLabel="Sign in"
          actionTo="/login"
          icon={<FeatherUser className="h-6 w-6" />}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4 px-4 py-4 mobile:px-3">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "My Account" }]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-neutral-border bg-white p-6">
        <div>
          <h1 className="font-['Bricolage_Grotesque'] text-[28px] font-[800]">
            Welcome, {user.name}
          </h1>
          <p className="text-body text-subtext-color">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            signOut();
            navigate("/");
          }}
          className="cursor-pointer rounded-xl border border-neutral-border px-4 py-2 text-caption-bold hover:bg-neutral-100"
        >
          Sign out
        </button>
      </div>

      <div className="grid grid-cols-3 gap-5 mobile:grid-cols-1">
        <Link
          to="/orders"
          className="rounded-3xl border border-neutral-border bg-white p-6 transition-all hover:border-brand-300 hover:shadow-md"
        >
          <FeatherPackage className="h-6 w-6 text-brand-600" />
          <h2 className="mt-3 font-['Bricolage_Grotesque'] text-[20px] font-[800]">
            Your Orders ({orders.length})
          </h2>
          <p className="mt-1 text-body text-subtext-color">
            Inspect order previews and delivery details.
          </p>
        </Link>

        <Link
          to="/wishlist"
          className="rounded-3xl border border-neutral-border bg-white p-6 transition-all hover:border-brand-300 hover:shadow-md"
        >
          <FeatherHeart className="h-6 w-6 text-ember" />
          <h2 className="mt-3 font-['Bricolage_Grotesque'] text-[20px] font-[800]">
            Saved Wishlist ({wishlistIds.length})
          </h2>
          <p className="mt-1 text-body text-subtext-color">
            View saved hardware and move items to bag.
          </p>
        </Link>

        <button
          type="button"
          onClick={() => setPincodeModalOpen(true)}
          className="cursor-pointer rounded-3xl border border-neutral-border bg-white p-6 text-left transition-all hover:border-brand-300 hover:shadow-md"
        >
          <FeatherMapPin className="h-6 w-6 text-brand-600" />
          <h2 className="mt-3 font-['Bricolage_Grotesque'] text-[20px] font-[800]">
            Delivery Pincode
          </h2>
          <p className="mt-1 text-body text-subtext-color">
            {savedPincode
              ? `Current pincode: ${savedPincode}`
              : "Set your default Indian pincode"}
          </p>
        </button>
      </div>
    </div>
  );
}

export function WishlistPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    productRepository
      .getProductsByIds(wishlistIds)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <div className="flex w-full flex-col gap-4 px-4 py-4 mobile:px-3">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Wishlist" }]}
      />
      <h1 className="font-['Bricolage_Grotesque'] text-[30px] font-[800] mobile:text-[24px]">
        Saved Wishlist ({wishlistIds.length})
      </h1>

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : products.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save rugged phones, audio gear, and wearables while browsing to compare them later."
          actionLabel="Explore products"
          actionTo="/category/all"
          icon={<FeatherHeart className="h-6 w-6" />}
        />
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}

export function OrdersPage() {
  const { orders } = useStore();

  return (
    <div className="flex w-full flex-col gap-4 px-4 py-4 mobile:px-3">
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Order History" }]}
      />
      <h1 className="font-['Bricolage_Grotesque'] text-[30px] font-[800] mobile:text-[24px]">
        Order History
      </h1>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders placed yet"
          description="Once you complete the checkout preview, your simulated order history will appear here."
          actionLabel="Shop now"
          actionTo="/category/all"
          icon={<FeatherPackage className="h-6 w-6" />}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-neutral-border bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-border pb-4">
                <div className="flex flex-wrap gap-6 text-caption">
                  <div>
                    <div className="text-subtext-color">ORDER ID</div>
                    <div className="font-bold text-default-font">{order.id}</div>
                  </div>
                  <div>
                    <div className="text-subtext-color">DATE</div>
                    <div className="font-semibold">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </div>
                  </div>
                  <div>
                    <div className="text-subtext-color">TOTAL</div>
                    <div className="font-bold">{formatINR(order.total)}</div>
                  </div>
                </div>
                <Link
                  to={`/orders/${order.id}`}
                  className="rounded-xl border border-neutral-border px-4 py-2 text-caption-bold hover:bg-neutral-50"
                >
                  View order details
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-4">
                {order.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantLabel ?? "std"}`}
                    className="flex items-center gap-3"
                  >
                    <img
                      src={item.image || FALLBACK_PRODUCT_IMAGE}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                      className="h-14 w-14 rounded-xl bg-neutral-50 object-contain p-1"
                    />
                    <div>
                      <p className="text-body-bold">{item.title}</p>
                      <p className="text-caption text-subtext-color">
                        Qty: {item.quantity} · {formatINR(item.unitPrice)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderDetailPage({ orderId }: { orderId: string }) {
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-12 mobile:px-4">
        <EmptyState
          title="Order not found"
          description="We could not locate that order in this browser session."
          actionLabel="Back to Order History"
          actionTo="/orders"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-8 py-6 mobile:px-4">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Orders", to: "/orders" },
          { label: order.id },
        ]}
      />

      <div className="rounded-3xl border border-neutral-border bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-['Bricolage_Grotesque'] text-[26px] font-[800]">
              Order {order.id}
            </h1>
            <p className="text-caption text-subtext-color">
              Placed on {new Date(order.createdAt).toLocaleString("en-IN")} ·{" "}
              {order.deliveryEstimate}
            </p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-caption-bold text-amber-900">
            Frontend Preview Order
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 border-t border-neutral-border pt-6 mobile:grid-cols-1">
          <div>
            <h2 className="text-caption-bold uppercase tracking-wider text-subtext-color">
              Shipping Address
            </h2>
            <p className="mt-2 font-semibold">{order.shippingAddress.fullName}</p>
            <p className="text-body text-neutral-700">
              {order.shippingAddress.addressLine1}
              {order.shippingAddress.addressLine2
                ? `, ${order.shippingAddress.addressLine2}`
                : ""}
            </p>
            <p className="text-body text-neutral-700">
              {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="mt-1 text-caption text-subtext-color">
              Phone: {order.shippingAddress.phone}
            </p>
          </div>

          <div>
            <h2 className="text-caption-bold uppercase tracking-wider text-subtext-color">
              Payment Summary
            </h2>
            <div className="mt-2 space-y-1.5 text-body">
              <div className="flex justify-between">
                <span className="text-subtext-color">Payment Method</span>
                <span className="uppercase font-semibold">
                  {order.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-subtext-color">Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-subtext-color">Shipping</span>
                <span>
                  {order.shippingFee === 0
                    ? "Free"
                    : formatINR(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-border pt-2 font-bold">
                <span>Total</span>
                <span>{formatINR(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

