import { defineConfig } from "@playwright/test";

// Placeholder (Part 2 section 25.5). Projects, base URLs per host (www / admin) and the Razorpay test setup arrive with the first specs.
export default defineConfig({
  testDir: ".",
  testMatch: "**/*.spec.ts",
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000" },
});
