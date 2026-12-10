import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "extension/**", "marketing/**", ".claude/**"]),
  { rules: { "no-console": ["warn", { allow: ["info", "warn", "error"] }] } },
]);
