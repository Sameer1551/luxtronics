import { useEffect, useMemo, useState } from "react";
import {
  FeatherBadgeCheck,
  FeatherCheck,
  FeatherHeart,
  FeatherMapPin,
  FeatherMinus,
  FeatherPlus,
  FeatherReceiptText,
  FeatherShoppingBag,
  FeatherStar,
  FeatherTruck,
} from "../icons";
import { Link, useNavigate } from "../../router/Router";
import { useStore } from "../../state/StoreContext";
import type { Product } from "../../types/product";
import {
  FALLBACK_PRODUCT_IMAGE,
  formatINR,
  formatStockLabel,
} from "../../utils/format";
import { Breadcrumbs } from "../ui/Breadcrumbs";
import { ProductCarousel } from "./ProductCarousel";
import { ProductComparison } from "./ProductComparison";
import { ProductGallery } from "./ProductGallery";
import { ProductReviews } from "./ProductReviews";

interface ProductDetailProps {
  product: Product;
  bundleProducts: Product[];
  relatedProducts: Product[];
  similarProducts: Product[];
  comparableProducts: Product[];
  recentlyViewedProducts: Product[];
}

export function ProductDetail({
  product,
  bundleProducts,
  relatedProducts,
  similarProducts,
  comparableProducts,
  recentlyViewedProducts,
}: ProductDetailProps) {
  const navigate = useNavigate();
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    savedPincode,
    setPincodeModalOpen,
  } = useStore();

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedBundleIds, setSelectedBundleIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setQuantity(1);
    setSelectedBundleIds([
      product.id,
      ...bundleProducts.map((b) => b.id),
    ]);
  }, [product.id, bundleProducts]);

  const activeVariant = product.variants?.[selectedVariantIdx];
  const unitPrice = product.sellingPrice + (activeVariant?.priceDelta ?? 0);
  const mrpPrice = product.mrpPrice
    ? product.mrpPrice + (activeVariant?.priceDelta ?? 0)
    : undefined;
  const stock = formatStockLabel(activeVariant?.stockStatus ?? product.stockStatus);
  const wishlisted = isWishlisted(product.id);

  // Group specifications by category
  const specGroups = useMemo(() => {
    const map = new Map<string, typeof product.specifications>();
    for (const spec of product.specifications) {
      const list = map.get(spec.group) ?? [];
      list.push(spec);
      map.set(spec.group, list);
    }
    return Array.from(map.entries());
  }, [product.specifications]);

  const bundlePool = useMemo(
    () => [product, ...bundleProducts],
    [product, bundleProducts]
  );

  const selectedBundleItems = bundlePool.filter((item) =>
    selectedBundleIds.includes(item.id)
  );
  const bundleTotal = selectedBundleItems.reduce(
    (sum, item) => sum + item.sellingPrice,
    0
  );

  const handleAdd = () => {
    addToCart(product, quantity, activeVariant);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, activeVariant);
    navigate("/checkout");
  };

  return (
    <div className="flex w-full flex-col gap-5 px-4 py-4 mobile:gap-4 mobile:px-3">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          {
            label: product.categoryName,
            to: `/category/${product.categorySlug}`,
          },
          { label: product.shortTitle ?? product.title },
        ]}
      />

      {/* Main 3-Column Amazon-Inspired Product Hero */}
      <section className="grid grid-cols-12 items-start gap-5 mobile:grid-cols-1">
        {/* Left: Image Gallery (5 cols) */}
        <div className="col-span-5 sticky top-28 mobile:static mobile:col-span-1">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        {/* Center: Product Info, Variants & Highlights (4 cols) */}
        <div className="col-span-4 flex flex-col gap-5 mobile:col-span-1">
          <div>
            {product.brand && (
              <Link
                to={`/search?brand=${encodeURIComponent(product.brand)}`}
                className="text-caption-bold font-caption-bold uppercase tracking-wider text-brand-600 hover:underline"
              >
                Visit the {product.brand} Store
              </Link>
            )}
            <h1 className="mt-1.5 font-['Bricolage_Grotesque'] text-[28px] font-[800] leading-[1.15] tracking-tight text-default-font mobile:text-[24px]">
              {product.title}
            </h1>

            {typeof product.rating === "number" && (
              <a
                href="#reviews"
                className="mt-2.5 inline-flex items-center gap-2 text-body font-medium hover:text-brand-600"
              >
                <span className="inline-flex items-center gap-1 font-bold text-default-font">
                  <FeatherStar className="h-4 w-4 text-amber-500" />
                  {product.rating.toFixed(1)}
                </span>
                {typeof product.reviewCount === "number" && (
                  <span className="text-subtext-color">
                    ({product.reviewCount} ratings)
                  </span>
                )}
              </a>
            )}
          </div>

          {/* Pricing Block */}
          <div className="rounded-2xl border border-neutral-border bg-white p-4">
            <div className="flex flex-wrap items-baseline gap-2.5">
              {product.discountLabel && (
                <span className="rounded-md bg-ember px-2 py-0.5 text-caption-bold text-white">
                  {product.discountLabel}
                </span>
              )}
              <span className="font-['Bricolage_Grotesque'] text-[32px] font-[800] text-default-font">
                {formatINR(unitPrice)}
              </span>
            </div>
            {mrpPrice && mrpPrice > unitPrice && (
              <p className="mt-1 text-caption text-subtext-color">
                M.R.P.:{" "}
                <span className="line-through">{formatINR(mrpPrice)}</span>{" "}
                <span className="ml-1 text-emerald-700 font-semibold">
                  Inclusive of all taxes (GST invoice available)
                </span>
              </p>
            )}
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div>
              <div className="mb-2 text-caption-bold uppercase tracking-wider text-subtext-color">
                Configuration:{" "}
                <span className="text-default-font">
                  {activeVariant?.label}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant, idx) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-caption-bold transition-all ${
                      selectedVariantIdx === idx
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-neutral-border bg-white hover:border-neutral-400"
                    }`}
                  >
                    {variant.swatchHex && (
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: variant.swatchHex }}
                      />
                    )}
                    {variant.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Product Highlights (About this item) */}
          {product.highlights.length > 0 && (
            <div className="border-t border-neutral-border pt-4">
              <h2 className="font-['Bricolage_Grotesque'] text-[18px] font-[800]">
                About this item
              </h2>
              <ul className="mt-2.5 space-y-2 text-body text-neutral-700">
                {product.highlights.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <FeatherCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Amazon-Style Buy Box (3 cols) */}
        <div className="col-span-3 sticky top-28 rounded-3xl border border-neutral-border bg-white p-5 shadow-[0px_20px_50px_-30px_rgba(23,20,25,0.2)] mobile:static mobile:col-span-1">
          <div className="font-['Bricolage_Grotesque'] text-[26px] font-[800]">
            {formatINR(unitPrice)}
          </div>

          <div className="mt-2 flex items-start gap-2 text-body">
            <FeatherTruck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <div>
              <span className="font-semibold text-default-font">
                {product.deliveryEstimate}
              </span>
              <p className="text-caption text-subtext-color">
                {savedPincode
                  ? `Delivering to India ${savedPincode}`
                  : "Estimated Pan-India delivery"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPincodeModalOpen(true)}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-caption-bold text-brand-600 hover:underline"
          >
            <FeatherMapPin className="h-3.5 w-3.5" />
            {savedPincode ? "Change pincode" : "Select delivery pincode"}
          </button>

          <div
            className={`mt-4 text-body-bold font-body-bold ${
              stock.tone === "success"
                ? "text-emerald-700"
                : stock.tone === "warning"
                ? "text-amber-700"
                : "text-ember"
            }`}
          >
            {stock.label}
          </div>

          {/* Quantity Selector */}
          <div className="mt-4 flex items-center justify-between rounded-xl border border-neutral-border bg-neutral-50 px-3 py-2">
            <span className="text-caption-bold text-subtext-color">
              Quantity
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white border border-neutral-border hover:bg-neutral-100"
              >
                <FeatherMinus className="h-3.5 w-3.5" />
              </button>
              <span className="w-5 text-center text-body-bold font-body-bold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white border border-neutral-border hover:bg-neutral-100"
              >
                <FeatherPlus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={product.stockStatus === "out_of_stock"}
              onClick={handleAdd}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 text-body-bold font-body-bold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
              <FeatherShoppingBag className="h-4 w-4" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={product.stockStatus === "out_of_stock"}
              onClick={handleBuyNow}
              className="flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-lime text-body-bold font-body-bold text-neutral-900 transition-colors hover:bg-lime/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Buy Now
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-border bg-white text-caption-bold font-caption-bold text-default-font hover:bg-neutral-50"
            >
              <FeatherHeart
                className={`h-4 w-4 ${wishlisted ? "text-ember" : ""}`}
              />
              {wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
            </button>
          </div>

          {/* Mini Guarantees */}
          <div className="mt-5 space-y-2 border-t border-neutral-border pt-4 text-caption text-subtext-color">
            <div className="flex items-center gap-2">
              <FeatherReceiptText className="h-4 w-4 text-neutral-700" />
              <span>GST tax invoice included</span>
            </div>
            <div className="flex items-center gap-2">
              <FeatherBadgeCheck className="h-4 w-4 text-neutral-700" />
              <span>SKU: {activeVariant?.sku ?? product.sku}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Bought Together */}
      {bundleProducts.length > 0 && (
        <section className="rounded-3xl border border-neutral-border bg-white p-6 mobile:p-4">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-['Bricolage_Grotesque'] text-[22px] font-[800]">
                Frequently Bought Together
              </h2>
              <p className="mt-0.5 text-caption text-subtext-color">
                Combine compatible hardware and accessories in one click.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-stretch justify-between gap-6">
            <div className="flex flex-1 flex-wrap items-center gap-3 mobile:flex-col mobile:items-stretch">
              {bundlePool.map((item, idx) => {
                const checked = selectedBundleIds.includes(item.id);
                const isPrimary = idx === 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 mobile:flex-col mobile:items-stretch"
                  >
                    {idx > 0 && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-[18px] font-bold text-neutral-500 mobile:mx-auto">
                        +
                      </span>
                    )}

                    <div
                      className={`relative flex w-56 flex-col rounded-2xl border p-3.5 transition-all mobile:w-full ${
                        checked
                          ? "border-brand-500 bg-white shadow-sm"
                          : "border-neutral-border bg-neutral-50/70 opacity-65"
                      }`}
                    >
                      <div className="mb-2.5 flex items-center justify-between">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-caption-bold">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedBundleIds((prev) =>
                                prev.includes(item.id)
                                  ? prev.filter((id) => id !== item.id)
                                  : [...prev, item.id]
                              )
                            }
                            className="h-4 w-4 accent-brand-600"
                          />
                          <span className="text-subtext-color">
                            {isPrimary ? "This item" : "Add-on"}
                          </span>
                        </label>
                      </div>

                      <Link
                        to={`/products/${item.slug}`}
                        className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-neutral-50 p-3"
                      >
                        <img
                          src={item.images[0]?.url ?? FALLBACK_PRODUCT_IMAGE}
                          alt={item.shortTitle ?? item.title}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                          }}
                          className="h-full w-full object-contain transition-transform duration-200 hover:scale-105"
                        />
                      </Link>

                      <Link
                        to={`/products/${item.slug}`}
                        className="mt-3 block min-h-[38px] font-['Bricolage_Grotesque'] text-[14px] font-[700] leading-snug text-default-font hover:text-brand-600 line-clamp-2"
                      >
                        {item.shortTitle ?? item.title}
                      </Link>

                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-['Bricolage_Grotesque'] text-[17px] font-[800] text-default-font">
                          {formatINR(item.sellingPrice)}
                        </span>
                        {item.mrpPrice && item.mrpPrice > item.sellingPrice && (
                          <span className="text-[11px] text-neutral-400 line-through">
                            {formatINR(item.mrpPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex min-w-[250px] flex-col justify-center gap-3 rounded-2xl border border-neutral-border bg-neutral-50 p-5 mobile:w-full">
              <div className="text-caption font-medium text-subtext-color">
                Total for {selectedBundleItems.length} selected{" "}
                {selectedBundleItems.length === 1 ? "item" : "items"}:
              </div>
              <div className="font-['Bricolage_Grotesque'] text-[28px] font-[800] leading-none text-default-font">
                {formatINR(bundleTotal)}
              </div>
              <button
                type="button"
                disabled={selectedBundleItems.length === 0}
                onClick={() => {
                  selectedBundleItems.forEach((item) =>
                    addToCart(item, 1, item.variants?.[0])
                  );
                }}
                className="mt-1 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 text-caption-bold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FeatherShoppingBag className="h-4 w-4" />
                Add {selectedBundleItems.length} to bag
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Detailed Description, Features & Technical Specifications */}
      <section className="grid grid-cols-12 gap-6 mobile:grid-cols-1">
        <div className="col-span-6 space-y-6 rounded-3xl border border-neutral-border bg-white p-6 mobile:col-span-1">
          <div>
            <h2 className="font-['Bricolage_Grotesque'] text-[22px] font-[800]">
              Product Description & Features
            </h2>
            <p className="mt-3 text-body leading-relaxed text-neutral-700">
              {product.description}
            </p>
          </div>

          {product.features.length > 0 && (
            <div>
              <h3 className="text-body-bold font-body-bold text-default-font">
                Key Engineering Features
              </h3>
              <ul className="mt-2 space-y-2 text-body text-neutral-700">
                {product.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Product & Manufacturer Information */}
          <div className="border-t border-neutral-border pt-4">
            <h3 className="text-body-bold font-body-bold text-default-font">
              Product & Manufacturer Information
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-caption">
              <div>
                <dt className="text-subtext-color">SKU</dt>
                <dd className="font-semibold text-default-font">{product.sku}</dd>
              </div>
              <div>
                <dt className="text-subtext-color">Supplier Reference</dt>
                <dd className="font-semibold text-default-font">
                  {product.supplierProductId}
                </dd>
              </div>
              {product.manufacturer && (
                <>
                  <div>
                    <dt className="text-subtext-color">Manufacturer</dt>
                    <dd className="font-semibold text-default-font">
                      {product.manufacturer.name}
                    </dd>
                  </div>
                  {product.manufacturer.countryOfOrigin && (
                    <div>
                      <dt className="text-subtext-color">Country of Origin</dt>
                      <dd className="font-semibold text-default-font">
                        {product.manufacturer.countryOfOrigin}
                      </dd>
                    </div>
                  )}
                  {product.manufacturer.warrantySummary && (
                    <div className="col-span-2">
                      <dt className="text-subtext-color">Warranty</dt>
                      <dd className="font-semibold text-default-font">
                        {product.manufacturer.warrantySummary}
                      </dd>
                    </div>
                  )}
                </>
              )}
            </dl>
          </div>
        </div>

        <div className="col-span-6 rounded-3xl border border-neutral-border bg-white p-6 mobile:col-span-1">
          <h2 className="font-['Bricolage_Grotesque'] text-[22px] font-[800]">
            Technical Specifications
          </h2>
          <div className="mt-4 space-y-5">
            {specGroups.map(([groupName, rows]) => (
              <div key={groupName}>
                <h3 className="mb-2 text-caption-bold uppercase tracking-wider text-brand-700">
                  {groupName}
                </h3>
                <div className="divide-y divide-neutral-border/70 rounded-2xl border border-neutral-border">
                  {rows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-2 gap-4 px-4 py-2.5 text-body"
                    >
                      <span className="text-subtext-color">{row.label}</span>
                      <span className="font-medium text-default-font">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Comparison (conditionally rendered when comparable products exist) */}
      <ProductComparison
        currentProduct={product}
        products={comparableProducts}
      />

      {/* Customer Q&A (conditionally rendered when data exists) */}
      {product.qna && product.qna.length > 0 && (
        <section className="rounded-3xl border border-neutral-border bg-white p-6 mobile:p-4">
          <h2 className="font-['Bricolage_Grotesque'] text-[22px] font-[800]">
            Customer Questions & Answers
          </h2>
          <div className="mt-4 divide-y divide-neutral-border">
            {product.qna.map((qa) => (
              <div key={qa.id} className="py-4 first:pt-0 last:pb-0">
                <p className="text-body-bold font-body-bold text-default-font">
                  Q: {qa.question}
                </p>
                <p className="mt-1.5 text-body text-neutral-700">
                  A: {qa.answer}
                </p>
                {qa.answeredBy && (
                  <p className="mt-1 text-caption text-subtext-color">
                    Answered by {qa.answeredBy}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <ProductReviews productId={product.id} productTitle={product.title} />

      {/* Discovery Carousels */}
      <ProductCarousel
        title="Customers who viewed this item also viewed"
        products={relatedProducts}
        compactCards
      />

      <ProductCarousel
        title="Similar products in this category"
        products={similarProducts}
        viewAllTo={`/category/${product.categorySlug}`}
        compactCards
      />

      {recentlyViewedProducts.length > 0 && (
        <ProductCarousel
          title="Your recently viewed items"
          products={recentlyViewedProducts}
          compactCards
        />
      )}
    </div>
  );
}

