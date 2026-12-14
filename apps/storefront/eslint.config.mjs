import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // Ported verbatim from the approved UI preview (temp/.../frontend). Its
    // data-loading effects set state in effects by design; keep behaviour identical.
    files: [
      "src/components/**/*.{ts,tsx}",
      "src/views/**/*.{ts,tsx}",
      "src/state/**/*.{ts,tsx}",
    ],
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
]);

export default eslintConfig;
