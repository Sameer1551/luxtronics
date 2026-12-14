import type { StockStatus } from "../types/product";

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function computeDiscountPercent(
  sellingPrice: number,
  mrpPrice?: number
): number | undefined {
  if (!mrpPrice || mrpPrice <= sellingPrice) return undefined;
  return Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100);
}

export function formatStockLabel(
  status: StockStatus
): { label: string; tone: "success" | "warning" | "danger" } {
  switch (status) {
    case "in_stock":
      return { label: "In stock", tone: "success" };
    case "low_stock":
      return {
        label: "Limited availability",
        tone: "warning",
      };
    case "preorder":
      return { label: "Available for pre-order", tone: "warning" };
    case "out_of_stock":
      return { label: "Currently out of stock", tone: "danger" };
  }
}

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#f6f3ee"/>
      <rect x="130" y="120" width="140" height="160" rx="18" fill="#efeae2" stroke="#cdc4b7" stroke-width="2"/>
      <circle cx="200" cy="188" r="26" fill="#e3dcd2"/>
      <text x="200" y="246" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#6b6470">LUXTRONICS</text>
    </svg>`
  );

