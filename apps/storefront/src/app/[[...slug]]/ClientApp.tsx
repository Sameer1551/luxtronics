"use client";

import dynamic from "next/dynamic";

// The storefront UI uses its own history-based router and browser storage,
// so it renders on the client only (same behaviour as the original preview).
const App = dynamic(() => import("@/App"), { ssr: false });

export function ClientApp() {
  return <App />;
}
