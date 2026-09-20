import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      // These components load remote Supabase data from effects. The rule
      // flags the async completion callback even though the state update is
      // not synchronous with the effect body.
      "react-hooks/set-state-in-effect": "off",
      // These images come from user-controlled Supabase URLs and YouTube's
      // thumbnail service, so the native fallback/error handling is intentional.
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([".next/**", "node_modules/**", ".pnpm-store/**"]),
]);
