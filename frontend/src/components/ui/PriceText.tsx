"use client";

import { useCurrency } from "@/components/providers/CurrencyProvider";

export function PriceText({
  amountInr,
  className,
}: {
  amountInr: number;
  className?: string;
}) {
  const { formatPrice } = useCurrency();
  return <span className={className}>{formatPrice(amountInr)}</span>;
}

