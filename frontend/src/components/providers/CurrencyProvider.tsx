"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type DisplayCurrency = "INR" | "USD" | "EUR" | "GBP" | "AED";

export interface CurrencyOption {
  code: DisplayCurrency;
  symbol: string;
  label: string;
  rateFromInr: number;
}

export const SUPPORTED_CURRENCIES: CurrencyOption[] = [
  { code: "INR", symbol: "₹", label: "Indian Rupee", rateFromInr: 1 },
  { code: "USD", symbol: "$", label: "US Dollar", rateFromInr: 0.012 },
  { code: "EUR", symbol: "€", label: "Euro", rateFromInr: 0.011 },
  { code: "GBP", symbol: "£", label: "British Pound", rateFromInr: 0.0094 },
  { code: "AED", symbol: "د.إ", label: "UAE Dirham", rateFromInr: 0.044 },
];

interface CurrencyContextValue {
  currency: DisplayCurrency;
  currencyOption: CurrencyOption;
  setCurrency: (code: DisplayCurrency) => void;
  formatPrice: (amountInr: number) => string;
}

const CURRENCY_KEY = "luxtronics_currency";
const CURRENCY_EVENT = "luxtronics-currency-change";

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function subscribeCurrency(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CURRENCY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CURRENCY_EVENT, callback);
  };
}

function readCurrency(): DisplayCurrency {
  if (typeof window === "undefined") return "INR";
  const stored = window.localStorage.getItem(CURRENCY_KEY);
  const valid = SUPPORTED_CURRENCIES.some((c) => c.code === stored);
  return valid ? (stored as DisplayCurrency) : "INR";
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const currency = useSyncExternalStore(
    subscribeCurrency,
    readCurrency,
    (): DisplayCurrency => "INR"
  );

  const setCurrency = useCallback((code: DisplayCurrency) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(CURRENCY_KEY, code);
    window.dispatchEvent(new Event(CURRENCY_EVENT));
  }, []);

  const currencyOption = useMemo(
    () =>
      SUPPORTED_CURRENCIES.find((c) => c.code === currency) ??
      SUPPORTED_CURRENCIES[0],
    [currency]
  );

  const formatPrice = useCallback(
    (amountInr: number) => {
      const converted = amountInr * currencyOption.rateFromInr;
      if (currencyOption.code === "INR") {
        return new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(converted);
      }
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currencyOption.code,
        minimumFractionDigits: converted < 10 ? 2 : 0,
        maximumFractionDigits: converted < 10 ? 2 : 0,
      }).format(converted);
    },
    [currencyOption]
  );

  const value = useMemo(
    () => ({ currency, currencyOption, setCurrency, formatPrice }),
    [currency, currencyOption, setCurrency, formatPrice]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }
  return ctx;
}

