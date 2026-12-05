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
    // Deck and pitch-video tools have their own package.json and lint setup.
    "scripts/deck/**",
    "scripts/video/pitch/**",
    // Sylva prototype pages kept as design reference, not app code.
    "docs/design/sylva/reference/**",
  ]),
]);

export default eslintConfig;
