import { FeatherShoppingBag, FeatherStar } from "../icons";
import { Link } from "../../router/Router";
import { useStore } from "../../state/StoreContext";
import type { Product } from "../../types/product";
import {
  FALLBACK_PRODUCT_IMAGE,
  formatINR,
  formatStockLabel,
} from "../../utils/format";

interface ProductComparisonProps {
  currentProduct: Product;
  products: Product[];
}

export function ProductComparison({
  currentProduct,
  products,
}: ProductComparisonProps) {
  const { addToCart } = useStore();

  if (products.length < 2) {
    return null;
  }

  // Collect shared comparable spec keys/labels dynamically from supplied products
  const specLabelMap = new Map<string, string>();
  for (const product of products) {
    for (const spec of product.specifications) {
      const key = spec.comparableKey ?? spec.label;
      if (!specLabelMap.has(key)) {
        specLabelMap.set(key, spec.label);
      }
    }
  }
  const specRows = Array.from(specLabelMap.entries()).slice(0, 6);

  return (
    <section className="w-full rounded-3xl border border-neutral-border bg-white p-6 mobile:p-4">
      <div className="mb-5">
        <h2 className="font-['Bricolage_Grotesque'] text-[24px] font-[800] mobile:text-[20px]">
          Compare with similar items
        </h2>
        <p className="mt-0.5 text-body text-subtext-color">
          Side-by-side specification and pricing comparison.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-neutral-border align-top">
              <th className="w-44 py-4 pr-4 text-caption-bold uppercase tracking-wider text-subtext-color">
                Product
              </th>
              {products.map((item) => {
                const isCurrent = item.id === currentProduct.id;
                return (
                  <th
                    key={item.id}
                    className={`w-56 p-4 align-top ${
                      isCurrent ? "rounded-t-2xl bg-brand-50/60" : ""
                    }`}
                  >
                    <Link
                      to={`/products/${item.slug}`}
                      className="flex flex-col items-start gap-3"
                    >
                      <div className="flex h-36 w-full items-center justify-center rounded-xl bg-neutral-50 p-3">
                        <img
                          src={item.images[0]?.url ?? FALLBACK_PRODUCT_IMAGE}
                          alt={item.shortTitle ?? item.title}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                          }}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="font-['Bricolage_Grotesque'] text-[15px] font-[700] leading-snug text-default-font hover:text-brand-600 line-clamp-2">
                        {isCurrent && (
                          <span className="mr-1.5 rounded bg-neutral-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            This item
                          </span>
                        )}
                        {item.shortTitle ?? item.title}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => addToCart(item, 1, item.variants?.[0])}
                      className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-neutral-900 px-3 py-2 text-caption-bold text-white hover:bg-brand-600"
                    >
                      <FeatherShoppingBag className="h-3.5 w-3.5" />
                      Add to bag
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-border/70 text-body">
            <tr>
              <td className="py-3.5 pr-4 font-semibold text-subtext-color">
                Price
              </td>
              {products.map((item) => (
                <td
                  key={item.id}
                  className={`px-4 py-3.5 font-['Bricolage_Grotesque'] text-[18px] font-[800] ${
                    item.id === currentProduct.id ? "bg-brand-50/40" : ""
                  }`}
                >
                  {formatINR(item.sellingPrice)}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-semibold text-subtext-color">
                Brand
              </td>
              {products.map((item) => (
                <td
                  key={item.id}
                  className={`px-4 py-3.5 ${
                    item.id === currentProduct.id ? "bg-brand-50/40" : ""
                  }`}
                >
                  {item.brand ?? "—"}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-semibold text-subtext-color">
                Rating
              </td>
              {products.map((item) => (
                <td
                  key={item.id}
                  className={`px-4 py-3.5 ${
                    item.id === currentProduct.id ? "bg-brand-50/40" : ""
                  }`}
                >
                  {typeof item.rating === "number" ? (
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <FeatherStar className="h-4 w-4 text-amber-500" />
                      {item.rating.toFixed(1)}
                    </span>
                  ) : (
                    <span className="text-caption text-subtext-color">
                      Not yet rated
                    </span>
                  )}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3.5 pr-4 font-semibold text-subtext-color">
                Availability
              </td>
              {products.map((item) => {
                const stock = formatStockLabel(item.stockStatus);
                return (
                  <td
                    key={item.id}
                    className={`px-4 py-3.5 text-caption-bold ${
                      item.id === currentProduct.id ? "bg-brand-50/40" : ""
                    }`}
                  >
                    <span
                      className={
                        stock.tone === "success"
                          ? "text-emerald-700"
                          : stock.tone === "warning"
                          ? "text-amber-700"
                          : "text-ember"
                      }
                    >
                      {stock.label}
                    </span>
                  </td>
                );
              })}
            </tr>

            {specRows.map(([key, label]) => (
              <tr key={key}>
                <td className="py-3.5 pr-4 font-semibold text-subtext-color">
                  {label}
                </td>
                {products.map((item) => {
                  const match = item.specifications.find(
                    (s) => (s.comparableKey ?? s.label) === key
                  );
                  return (
                    <td
                      key={item.id}
                      className={`px-4 py-3.5 text-caption font-medium text-default-font ${
                        item.id === currentProduct.id ? "bg-brand-50/40" : ""
                      }`}
                    >
                      {match?.value ?? "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

