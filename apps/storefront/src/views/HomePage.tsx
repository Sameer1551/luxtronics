import { useEffect, useState } from "react";
import {
  FeatherCable,
  FeatherChevronLeft,
  FeatherChevronRight,
  FeatherHeadphones,
  FeatherProjector,
  FeatherReceiptText,
  FeatherSmartphone,
  FeatherWatch,
} from "../components/icons";
import { ProductCarousel } from "../components/product/ProductCarousel";
import { ErrorState } from "../components/ui/ErrorState";
import { ProductGridSkeleton } from "../components/ui/Skeleton";
import { Link, useNavigate } from "../router/Router";
import { productRepository } from "../services/productRepository";
import { useStore } from "../state/StoreContext";
import type {
  BrandInfo,
  CategorySlug,
  DealItem,
  HeroSlide,
  Product,
} from "../types/product";
import { FALLBACK_PRODUCT_IMAGE, formatINR } from "../utils/format";

const CATEGORY_STRIP: {
  label: string;
  sub: string;
  to: string;
  icon: "phone" | "audio" | "watch" | "cable" | "projector";
}[] = [
  {
    label: "Rugged Phones",
    sub: "IP69K & Thermal",
    to: "/category/rugged-phones",
    icon: "phone",
  },
  {
    label: "Projector Phones",
    sub: "Up to 220 lm DLP",
    to: "/search?q=projector",
    icon: "projector",
  },
  {
    label: "Audio Devices",
    sub: "ANC & Bone Conduction",
    to: "/category/audio-devices",
    icon: "audio",
  },
  {
    label: "Smart Wearables",
    sub: "Titanium & GPS",
    to: "/category/smart-wearables",
    icon: "watch",
  },
  {
    label: "Charging Gear",
    sub: "100W GaN & Aramid",
    to: "/category/charging-gear",
    icon: "cable",
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { recentlyViewedIds, setBulkQuoteModalOpen } = useStore();

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [deals, setDeals] = useState<DealItem[]>([]);
  const [brands, setBrands] = useState<BrandInfo[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [bestSellerTab, setBestSellerTab] = useState<CategorySlug>("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHomeData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        heroRes,
        dealsRes,
        brandsRes,
        featuredRes,
        bestRes,
        newRes,
        trendRes,
      ] = await Promise.all([
        productRepository.getHeroSlides(),
        productRepository.getDeals(),
        productRepository.getBrands(),
        productRepository.queryProducts({ tag: "featured", pageSize: 8 }),
        productRepository.queryProducts({ tag: "bestSeller", pageSize: 8 }),
        productRepository.queryProducts({ tag: "newArrival", pageSize: 8 }),
        productRepository.queryProducts({ tag: "trending", pageSize: 8 }),
      ]);
      setSlides(heroRes);
      setDeals(dealsRes);
      setBrands(brandsRes);
      setFeatured(featuredRes.items);
      setBestSellers(bestRes.items);
      setNewArrivals(newRes.items);
      setTrending(trendRes.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load storefront data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHomeData();
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    let cancelled = false;
    productRepository.getProductsByIds(recentlyViewedIds).then((items) => {
      if (!cancelled) setRecentlyViewed(items);
    });
    return () => {
      cancelled = true;
    };
  }, [recentlyViewedIds]);

  const filteredBestSellers =
    bestSellerTab === "all"
      ? bestSellers
      : bestSellers.filter((p) => p.categorySlug === bestSellerTab);

  const currentSlide = slides[activeSlide];

  if (error) {
    return (
      <div className="mx-auto max-w-[1440px] px-8 py-12 mobile:px-4">
        <ErrorState message={error} onRetry={loadHomeData} />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4 px-4 pt-3 pb-6 mobile:gap-4 mobile:px-3 mobile:pt-3">
      {/* Hero Section: Full-width Marketplace Split */}
      <section className="grid grid-cols-12 gap-2.5 mobile:grid-cols-1">
        {/* Main Hero Carousel (8 cols) */}
        <div className="relative col-span-8 overflow-hidden rounded-2xl bg-neutral-900 text-white shadow-[0px_20px_40px_-24px_rgba(23,20,25,0.55)] mobile:col-span-1">
          {currentSlide ? (
            <div className="grid min-h-[320px] grid-cols-12 items-center gap-4 p-7 mobile:min-h-[280px] mobile:grid-cols-1 mobile:p-5">
              <div className="col-span-7 z-10 flex flex-col items-start mobile:col-span-1">
                <span className="inline-flex items-center rounded-full bg-lime px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-neutral-900">
                  {currentSlide.pillText}
                </span>
                <h1 className="mt-2.5 font-['Bricolage_Grotesque'] text-[36px] font-[800] leading-[1.06] tracking-tight mobile:text-[26px]">
                  {currentSlide.titleLine1}
                  <br />
                  <span className="font-['Instrument_Serif'] font-normal italic text-lime">
                    {currentSlide.titleLine2}
                  </span>
                </h1>
                <p className="mt-2 max-w-md text-caption font-body text-neutral-300">
                  {currentSlide.subtitle}
                </p>

                <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-['Bricolage_Grotesque'] text-[24px] font-[800]">
                    {formatINR(currentSlide.sellingPrice)}
                  </span>
                  <span className="text-caption text-neutral-400 line-through">
                    {formatINR(currentSlide.mrpPrice)}
                  </span>
                  <span className="rounded bg-white/15 px-1.5 py-0.5 text-[11px] font-bold text-lime">
                    {currentSlide.discountLabel}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/products/${currentSlide.productSlug}`}
                    className="rounded-xl bg-white px-4 py-2 text-caption-bold font-body-bold text-neutral-900 transition-colors hover:bg-lime"
                  >
                    Shop now
                  </Link>
                  <Link
                    to="/category/all"
                    className="rounded-xl border border-white/25 px-4 py-2 text-caption-bold font-body-bold text-white transition-colors hover:bg-white/10"
                  >
                    Explore catalogue
                  </Link>
                </div>
              </div>

              <div className="col-span-5 relative flex items-center justify-center mobile:col-span-1">
                <img
                  src={currentSlide.image}
                  alt={currentSlide.titleLine1}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="max-h-[240px] w-full rounded-xl object-contain drop-shadow-2xl"
                />
                <div className="absolute bottom-1 right-1 rounded-xl border border-white/15 bg-black/60 px-3 py-1.5 backdrop-blur-md">
                  <div className="font-['Bricolage_Grotesque'] text-[16px] font-[800] text-lime">
                    {currentSlide.metricValue}
                  </div>
                  <div className="text-[10px] text-neutral-300">
                    {currentSlide.metricLabel}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[320px] animate-pulse bg-neutral-800" />
          )}

          {/* Hero controls */}
          {slides.length > 1 && (
            <div className="absolute bottom-3 left-7 flex items-center gap-1.5 mobile:left-5">
              <button
                type="button"
                onClick={() =>
                  setActiveSlide(
                    (prev) => (prev - 1 + slides.length) % slides.length
                  )
                }
                aria-label="Previous slide"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <FeatherChevronLeft className="h-4 w-4" />
              </button>
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 cursor-pointer rounded-full transition-all ${
                    idx === activeSlide ? "w-7 bg-lime" : "w-2 bg-white/35"
                  }`}
                />
              ))}
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev + 1) % slides.length)
                }
                aria-label="Next slide"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <FeatherChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Right Promo Stack (4 cols) */}
        <div className="col-span-4 flex flex-col gap-2.5 mobile:col-span-1">
          <div className="flex flex-1 flex-col justify-between rounded-2xl border border-neutral-border bg-white p-4">
            <div>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-700">
                SIGNATURE AUDIO
              </span>
              <h2 className="mt-2 font-['Bricolage_Grotesque'] text-[19px] font-[800] leading-tight">
                Aura Studio ANC Headphones
              </h2>
              <p className="mt-1 text-caption text-subtext-color">
                -45dB hybrid noise cancellation & 60h battery.
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="font-['Bricolage_Grotesque'] text-[18px] font-[800]">
                ₹6,499
              </span>
              <Link
                to="/products/luxtronics-aura-studio-anc-headphones"
                className="rounded-lg bg-neutral-900 px-3.5 py-1.5 text-caption-bold text-white hover:bg-brand-600"
              >
                View product
              </Link>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between rounded-2xl bg-gradient-to-br from-brand-600 to-brand-900 p-4 text-white">
            <div>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-lime">
                B2B & FLEET SUPPLY
              </span>
              <h2 className="mt-2 font-['Bricolage_Grotesque'] text-[19px] font-[800] leading-tight">
                Equipping field teams?
              </h2>
              <p className="mt-1 text-caption text-brand-100">
                GST input tax credit invoices & bulk rugged device pricing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBulkQuoteModalOpen(true)}
              className="mt-3 w-fit cursor-pointer rounded-lg bg-lime px-3.5 py-1.5 text-caption-bold font-bold text-neutral-900 hover:bg-white"
            >
              Request bulk quote
            </button>
          </div>
        </div>
      </section>

      {/* Category Quick Strip */}
      <section className="grid grid-cols-5 gap-2 lg:grid-cols-5 md:grid-cols-3 mobile:grid-cols-2">
        {CATEGORY_STRIP.map((cat) => (
          <Link
            key={cat.label}
            to={cat.to}
            className="flex items-center gap-2.5 rounded-xl border border-neutral-border bg-white p-2.5 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-sm"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-brand-600">
              {cat.icon === "phone" && <FeatherSmartphone className="h-4 w-4" />}
              {cat.icon === "projector" && <FeatherProjector className="h-4 w-4" />}
              {cat.icon === "audio" && <FeatherHeadphones className="h-4 w-4" />}
              {cat.icon === "watch" && <FeatherWatch className="h-4 w-4" />}
              {cat.icon === "cable" && <FeatherCable className="h-4 w-4" />}
            </span>
            <div className="min-w-0">
              <div className="truncate font-['Bricolage_Grotesque'] text-[13.5px] font-[700] text-default-font">
                {cat.label}
              </div>
              <div className="truncate text-[11px] text-subtext-color">
                {cat.sub}
              </div>
            </div>
          </Link>
        ))}
      </section>

      {/* Deal of the Day Strip */}
      {deals.length > 0 && (
        <section className="rounded-2xl border border-neutral-border bg-white p-4 mobile:p-3">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-['Bricolage_Grotesque'] text-[20px] font-[800] mobile:text-[18px]">
                Deals of the Day
              </h2>
            </div>
            <Link
              to="/search?tag=deals"
              className="text-caption-bold font-caption-bold text-brand-600 hover:text-brand-700"
            >
              View all deals →
            </Link>
          </div>

          <div className="grid grid-cols-6 gap-2 lg:grid-cols-6 md:grid-cols-3 mobile:grid-cols-2">
            {deals.map((deal) => (
              <Link
                key={deal.id}
                to={`/products/${deal.productSlug}`}
                className="group flex flex-col rounded-xl border border-neutral-border/70 bg-neutral-50/50 p-2 transition-all hover:border-brand-300 hover:bg-white hover:shadow-sm"
              >
                <div className="relative h-36 overflow-hidden rounded-lg bg-white p-2">
                  <img
                    src={deal.image}
                    alt={deal.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-full w-full object-contain transition-transform group-hover:scale-105"
                  />
                  <span className="absolute left-1.5 top-1.5 rounded bg-ember px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {deal.discountLabel}
                  </span>
                </div>
                <p className="mt-2 truncate text-[12px] font-semibold text-default-font">
                  {deal.title}
                </p>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="font-['Bricolage_Grotesque'] text-[15px] font-[800]">
                    {formatINR(deal.sellingPrice)}
                  </span>
                  <span className="text-[11px] text-neutral-400 line-through">
                    {formatINR(deal.mrpPrice)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured & Best Sellers with Category Filter Tabs (Single-Row Horizontal Scroll) */}
      {loading ? (
        <section>
          <h2 className="mb-2.5 font-['Bricolage_Grotesque'] text-[20px] font-[800] mobile:text-[18px]">
            Featured Picks
          </h2>
          <ProductGridSkeleton count={6} />
        </section>
      ) : (
        <ProductCarousel
          title="Featured Picks"
          subtitle="Selected rugged smartphones, audio, and GaN accessories."
          products={filteredBestSellers}
          headerRight={
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { slug: "all", label: "All" },
                  { slug: "rugged-phones", label: "Rugged Phones" },
                  { slug: "audio-devices", label: "Audio" },
                  { slug: "smart-wearables", label: "Wearables" },
                  { slug: "charging-gear", label: "Charging" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => setBestSellerTab(tab.slug)}
                  className={`cursor-pointer rounded-full px-3.5 py-1 text-caption-bold transition-colors ${
                    bestSellerTab === tab.slug
                      ? "bg-neutral-900 text-white"
                      : "border border-neutral-border bg-white text-default-font hover:bg-neutral-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          }
        />
      )}

      {/* New Arrivals Carousel */}
      {!loading && newArrivals.length > 0 && (
        <ProductCarousel
          title="New Arrivals"
          subtitle="Freshly catalogued hardware ready for pan-India dispatch."
          products={newArrivals}
          viewAllTo="/search?sort=newest"
        />
      )}

      {/* Trending Products Carousel */}
      {!loading && trending.length > 0 && (
        <ProductCarousel
          title="More to Explore"
          subtitle="Further devices from the catalogue."
          products={trending}
          viewAllTo="/category/all"
        />
      )}

      {/* Recommended for You Carousel */}
      {!loading && featured.length > 0 && (
        <ProductCarousel
          title="Recommended for You"
          subtitle="Curated picks engineered for endurance and studio clarity."
          products={featured}
          viewAllTo="/category/all"
        />
      )}

      {/* Brand Collections */}
      {brands.length > 0 && (
        <section>
          <div className="mb-2.5 flex items-end justify-between">
            <div>
              <h2 className="font-['Bricolage_Grotesque'] text-[20px] font-[800] mobile:text-[18px]">
                Shop by Brand
              </h2>
              <p className="text-caption text-subtext-color">
                Brands in the catalogue.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-6 gap-2 lg:grid-cols-6 md:grid-cols-3 mobile:grid-cols-2">
            {brands.map((brand) => (
              <button
                key={brand.slug}
                type="button"
                onClick={() =>
                  navigate(`/search?brand=${encodeURIComponent(brand.name)}`)
                }
                className="flex cursor-pointer flex-col items-start rounded-xl border border-neutral-border bg-white p-3 text-left transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-sm"
              >
                <span className="font-['Bricolage_Grotesque'] text-[16px] font-[800] text-default-font">
                  {brand.name}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-brand-600">
                  {brand.tagline}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Carousel */}
      {recentlyViewed.length > 0 && (
        <ProductCarousel
          title="Recently Viewed"
          subtitle="Pick up where you left off."
          products={recentlyViewed}
          compactCards
        />
      )}

      {/* Customer Assurance Strip */}
      <section className="grid grid-cols-1 gap-3 rounded-2xl border border-neutral-border bg-white p-4 md:grid-cols-2 mobile:grid-cols-1">
        {[
          {
            icon: <FeatherReceiptText className="h-5 w-5 text-brand-600" />,
            title: "GST-Inclusive Pricing",
            desc: "100% compliant tax invoices for personal & B2B.",
          },
        ].map((item) => (
          <div key={item.title} className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50">
              {item.icon}
            </span>
            <div>
              <h3 className="text-body-bold font-body-bold text-default-font">
                {item.title}
              </h3>
              <p className="mt-0.5 text-caption text-subtext-color">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
