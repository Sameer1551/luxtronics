import { FeatherZap } from "../icons";
import { Link } from "../../router/Router";
import { useStore } from "../../state/StoreContext";

export function SiteFooter() {
  const { setBulkQuoteModalOpen } = useStore();

  return (
    <footer className="mt-8 w-full border-t border-neutral-800 bg-neutral-900 text-neutral-300">
      <div className="grid w-full grid-cols-5 gap-6 px-4 py-10 mobile:grid-cols-2 mobile:gap-6 mobile:px-3 mobile:py-8">
        {/* Brand column */}
        <div className="col-span-2 mobile:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700">
              <FeatherZap className="h-5 w-5" />
            </span>
            <span className="font-['Bricolage_Grotesque'] text-[20px] font-[800] tracking-[0.08em]">
              LUXTRONICS
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-body font-body text-neutral-400">
            Curated rugged smartphones, studio ANC audio, biometric wearables,
            and GaN charging gear engineered for India.
          </p>
          <p className="mt-4 text-caption font-caption text-neutral-500">
            GST-compliant invoicing · Pan-India dispatch · Dedicated B2B supply
          </p>
        </div>

        {/* Shop */}
        <div className="flex flex-col gap-2.5">
          <h4 className="text-caption-bold font-caption-bold uppercase tracking-wider text-white">
            Shop
          </h4>
          <Link to="/category/all" className="text-body hover:text-white">
            All Products
          </Link>
          <Link
            to="/category/rugged-phones"
            className="text-body hover:text-white"
          >
            Rugged Phones
          </Link>
          <Link
            to="/category/audio-devices"
            className="text-body hover:text-white"
          >
            Audio Devices
          </Link>
          <Link
            to="/category/smart-wearables"
            className="text-body hover:text-white"
          >
            Smart Wearables
          </Link>
          <Link
            to="/category/charging-gear"
            className="text-body hover:text-white"
          >
            Charging Gear
          </Link>
        </div>

        {/* Account & Orders */}
        <div className="flex flex-col gap-2.5">
          <h4 className="text-caption-bold font-caption-bold uppercase tracking-wider text-white">
            Customer
          </h4>
          <Link to="/account" className="text-body hover:text-white">
            My Account
          </Link>
          <Link to="/orders" className="text-body hover:text-white">
            Order History
          </Link>
          <Link to="/wishlist" className="text-body hover:text-white">
            Wishlist
          </Link>
          <Link to="/cart" className="text-body hover:text-white">
            Shopping Bag
          </Link>
          <button
            type="button"
            onClick={() => setBulkQuoteModalOpen(true)}
            className="cursor-pointer text-left text-body hover:text-white"
          >
            Bulk B2B Quotes
          </button>
        </div>

        {/* Company & Legal */}
        <div className="flex flex-col gap-2.5">
          <h4 className="text-caption-bold font-caption-bold uppercase tracking-wider text-white">
            Company
          </h4>
          <Link to="/about" className="text-body hover:text-white">
            About Luxtronics
          </Link>
          <Link to="/contact" className="text-body hover:text-white">
            Contact Us
          </Link>
          <Link to="/help" className="text-body hover:text-white">
            Help & FAQ
          </Link>
          <Link to="/privacy" className="text-body hover:text-white">
            Privacy Policy
          </Link>
          <Link to="/terms" className="text-body hover:text-white">
            Terms & Conditions
          </Link>
        </div>
      </div>

      <div className="border-t border-neutral-800">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-4 text-caption text-neutral-500 mobile:px-3">
          <span>© {new Date().getFullYear()} Luxtronics India. All rights reserved.</span>
          <span>Frontend preview · Catalog architecture ready for Sunsky + Spring Boot</span>
        </div>
      </div>
    </footer>
  );
}

