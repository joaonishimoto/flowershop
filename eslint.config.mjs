import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

import noHardcodedDesignValues from "./eslint-rules/no-hardcoded-design-values.mjs";

const designSystem = {
  rules: { "no-hardcoded-design-values": noHardcodedDesignValues },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Every colour, size, radius and shadow must come from a token.
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      // The only places allowed to hold raw values:
      "src/design-system/themes/**",
      "src/design-system/mode-script.ts",
      "**/*.test.ts",
    ],
    plugins: { "design-system": designSystem },
    rules: { "design-system/no-hardcoded-design-values": "error" },
  },
  {
    // The documentation page displays primitives, so it may reference them.
    files: ["src/design-system/docs/**/*.{ts,tsx}", "src/app/admin/design-system/**/*.{ts,tsx}"],
    plugins: { "design-system": designSystem },
    rules: {
      "design-system/no-hardcoded-design-values": ["error", { allowPrimitives: true }],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/maplibre-gl-worker.mjs",
  ]),
]);

export default eslintConfig;
