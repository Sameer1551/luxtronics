import { FeatherCheck, FeatherPackage } from "../components/icons";
import { EmptyState } from "../components/ui/EmptyState";
import { Link } from "../router/Router";
import { useStore } from "../state/StoreContext";
import { FALLBACK_PRODUCT_IMAGE, formatINR } from "../utils/format";

export function OrderConfirmedPage({ orderId }: { orderId: string }) {
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  if (!order) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-12 mobile:px-4">
        <EmptyState
          title="Order reference not found"
          description="This order preview is stored locally in your browser session."
          actionLabel="Continue shopping"
          actionTo="/"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-8 py-10 mobile:px-4">
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <FeatherCheck className="h-7 w-7" />
        </div>
        <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
          Frontend Preview Simulation
        </span>
        <h1 className="mt-3 font-['Bricolage_Grotesque'] text-[32px] font-[800] mobile:text-[24px]">
          Order Confirmation Interface
        </h1>
        <p className="mt-2 text-body text-subtext-color">
          Reference <strong className="text-default-font">{order.id}</strong>{" "}
          saved locally. Actual order fulfillment and payment capture will
          activate once the Spring Boot backend is connected.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={`/orders/${order.id}`}
            className="rounded-xl bg-neutral-900 px-5 py-2.5 text-body-bold text-white hover:bg-brand-600"
          >
            View Order Details
          </Link>
          <Link
            to="/category/all"
            className="rounded-xl border border-neutral-border bg-white px-5 py-2.5 text-body-bold hover:bg-neutral-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="rounded-3xl border border-neutral-border bg-white p-6">
        <div className="flex items-center gap-2 font-['Bricolage_Grotesque'] text-[20px] font-[800]">
          <FeatherPackage className="h-5 w-5 text-brand-600" />
          <span>Items in this order ({order.items.length})</span>
        </div>

        <div className="mt-4 divide-y divide-neutral-border">
          {order.items.map((item) => (
            <div
              key={`${item.productId}-${item.variantLabel ?? "std"}`}
              className="flex items-center gap-4 py-3"
            >
              <img
                src={item.image || FALLBACK_PRODUCT_IMAGE}
                alt={item.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="h-14 w-14 rounded-xl bg-neutral-50 object-contain p-1"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.title}</p>
                <p className="text-caption text-subtext-color">
                  Qty: {item.quantity}
                  {item.variantLabel ? ` · ${item.variantLabel}` : ""}
                </p>
              </div>
              <span className="font-bold">
                {formatINR(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-neutral-border pt-4 font-['Bricolage_Grotesque'] text-[20px] font-[800]">
          <span>Total</span>
          <span>{formatINR(order.total)}</span>
        </div>
      </div>
    </div>
  );
}

