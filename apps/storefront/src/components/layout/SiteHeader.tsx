import { useEffect, useRef, useState } from "react";
import {
  FeatherHeart,
  FeatherMapPin,
  FeatherMenu,
  FeatherShoppingBag,
  FeatherUser,
  FeatherX,
  FeatherZap,
} from "../icons";
import { Link, useLocation, useNavigate } from "../../router/Router";
import { useStore } from "../../state/StoreContext";
import { ProductSearch } from "../product/ProductSearch";

const CATEGORY_LINKS = [
  { label: "All products", to: "/category/all" },
  { label: "Rugged Phones", to: "/category/rugged-phones" },
  { label: "Audio Devices", to: "/category/audio-devices" },
  { label: "Smart Wearables", to: "/category/smart-wearables" },
  { label: "Charging Gear", to: "/category/charging-gear" },
  { label: "Today's deals", to: "/search?tag=deals", accent: true },
  { label: "Bulk orders", to: "#bulk-quote", isBulk: true },
];

export function SiteHeader() {
  const {
    cartCount,
    wishlistIds,
    savedPincode,
    user,
    setBagDrawerOpen,
    setWishlistDrawerOpen,
    setPincodeModalOpen,
    setBulkQuoteModalOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;

        if (currentY < 40) {
          setHeaderVisible(true);
        } else if (delta > 6 && currentY > 80) {
          setHeaderVisible(false);
        } else if (delta < -6) {
          setHeaderVisible(true);
        }

        lastScrollY.current = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-[#131921] text-white shadow-md transition-transform duration-300 ease-in-out ${
        headerVisible || mobileMenuOpen ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      {/* Main Header Bar (Amazon-style dark top bar) */}
      <div className="flex w-full items-center gap-3 px-4 py-2 mobile:gap-2 mobile:px-3">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded border border-white/20 text-white hover:border-white mobile:inline-flex"
          aria-label="Open menu"
        >
          <FeatherMenu className="h-5 w-5" />
        </button>

        {/* Brand Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded px-1.5 py-1 hover:outline hover:outline-1 hover:outline-white/70"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-sm">
            <FeatherZap className="h-4 w-4" />
          </span>
          <span className="font-['Bricolage_Grotesque'] text-[20px] font-[800] tracking-[0.04em] text-white mobile:text-[17px]">
            LUXTRONICS<span className="text-[12px] font-semibold text-neutral-300">.in</span>
          </span>
        </Link>

        {/* Pincode selector */}
        <button
          type="button"
          onClick={() => setPincodeModalOpen(true)}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-left transition-colors hover:outline hover:outline-1 hover:outline-white/70 mobile:hidden"
        >
          <FeatherMapPin className="mt-2 h-4 w-4 text-white" />
          <div className="leading-tight">
            <div className="text-[11px] text-neutral-300">
              {savedPincode ? `Delivering to ${savedPincode}` : "Deliver to"}
            </div>
            <div className="text-[13px] font-bold text-white">
              {savedPincode ? "Update location" : "Select pincode"}
            </div>
          </div>
        </button>

        {/* Desktop Search */}
        <div className="flex flex-1 mobile:hidden">
          <ProductSearch />
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1 mobile:ml-auto">
          <div className="flex items-center gap-1 rounded px-2 py-1.5 text-[12px] font-bold text-white mobile:hidden">
            <span>🇮🇳</span>
            <span>EN</span>
          </div>

          <Link
            to={user ? "/account" : "/login"}
            className="flex flex-col rounded px-2.5 py-1 leading-tight text-white transition-colors hover:outline hover:outline-1 hover:outline-white/70 mobile:flex-row mobile:items-center mobile:gap-1.5 mobile:px-2"
            aria-label="Account"
          >
            <span className="text-[11px] text-neutral-300 mobile:hidden">
              Hello, {user ? user.name.split(" ")[0] : "sign in"}
            </span>
            <span className="flex items-center gap-1 text-[13px] font-bold">
              <FeatherUser className="hidden h-4 w-4 mobile:inline" />
              <span className="mobile:hidden">Account &amp; Lists</span>
            </span>
          </Link>

          <Link
            to="/orders"
            className="flex flex-col rounded px-2.5 py-1 leading-tight text-white transition-colors hover:outline hover:outline-1 hover:outline-white/70 mobile:hidden"
          >
            <span className="text-[11px] text-neutral-300">Returns</span>
            <span className="text-[13px] font-bold">&amp; Orders</span>
          </Link>

          <button
            type="button"
            onClick={() => setWishlistDrawerOpen(true)}
            className="relative flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1.5 text-[13px] font-bold text-white transition-colors hover:outline hover:outline-1 hover:outline-white/70 mobile:px-2"
            aria-label="Wishlist"
          >
            <FeatherHeart className="h-4 w-4" />
            <span className="mobile:hidden">Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#febd69] px-1 text-[10px] font-extrabold text-[#131921]">
                {wishlistIds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setBagDrawerOpen(true)}
            className="flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1.5 text-[13px] font-bold text-white transition-colors hover:outline hover:outline-1 hover:outline-white/70"
            aria-label="Open shopping bag"
          >
            <div className="relative flex items-center">
              <FeatherShoppingBag className="h-5 w-5" />
              <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#febd69] px-1.5 text-[11px] font-extrabold text-[#131921]">
                {cartCount}
              </span>
            </div>
            <span className="mobile:hidden">Bag</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="hidden px-3 pb-2.5 mobile:block">
        <ProductSearch compact />
      </div>

      {/* Category Navigation Strip (Amazon-style secondary bar) */}
      <nav
        aria-label="Primary categories"
        className="bg-[#232f3e] text-white"
      >
        <div className="flex w-full items-center gap-1 overflow-x-auto px-4 py-1 mobile:px-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-[13px] font-bold text-white hover:outline hover:outline-1 hover:outline-white/70 mobile:hidden"
          >
            <FeatherMenu className="h-4 w-4" />
            All
          </button>

          {CATEGORY_LINKS.map((item) => {
            if (item.isBulk) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setBulkQuoteModalOpen(true)}
                  className="shrink-0 cursor-pointer rounded px-2.5 py-1 text-[13px] font-medium text-neutral-100 transition-colors hover:outline hover:outline-1 hover:outline-white/70"
                >
                  {item.label}
                </button>
              );
            }
            const active =
              location.pathname === item.to ||
              `${location.pathname}${location.search}` === item.to;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`shrink-0 rounded px-2.5 py-1 text-[13px] transition-colors hover:outline hover:outline-1 hover:outline-white/70 ${
                  item.accent
                    ? "font-bold text-[#febd69]"
                    : active
                    ? "font-bold text-white underline underline-offset-4"
                    : "font-medium text-neutral-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-80 max-w-[85vw] flex-col bg-default-background p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-4">
              <span className="font-['Bricolage_Grotesque'] text-[18px] font-[800] tracking-wider">
                LUXTRONICS
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-neutral-100"
                aria-label="Close menu"
              >
                <FeatherX className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-1 overflow-y-auto">
              <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-subtext-color">
                Shop Categories
              </p>
              {CATEGORY_LINKS.filter((c) => !c.isBulk).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(item.to);
                  }}
                  className="cursor-pointer rounded-xl px-3 py-2.5 text-left text-body-bold font-body-bold text-default-font hover:bg-neutral-100"
                >
                  {item.label}
                </button>
              ))}

              <p className="mt-4 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-subtext-color">
                Your Account
              </p>
              {[
                { label: user ? "My Account" : "Sign In / Register", to: user ? "/account" : "/login" },
                { label: "Wishlist", to: "/wishlist" },
                { label: "Order History", to: "/orders" },
                { label: "Shopping Bag", to: "/cart" },
                { label: "Help & FAQ", to: "/help" },
                { label: "Contact Us", to: "/contact" },
              ].map((link) => (
                <button
                  key={link.to}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(link.to);
                  }}
                  className="cursor-pointer rounded-xl px-3 py-2 text-left text-body font-body text-default-font hover:bg-neutral-100"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

