import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** Imports point one way: app → features → components → hooks → lib. */
const layer = (files, forbidden, message) => ({
  files,
  rules: { "no-restricted-imports": ["error", { patterns: [{ group: forbidden, message }] }] },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  layer(["src/components/**", "src/hooks/**", "src/config/**"], ["@/features/*", "@/app/*"], "Shared code can't depend on a feature. Move the shared part here, or this file into the feature."),
  layer(["src/lib/**"], ["@/features/*", "@/app/*", "@/components/*", "@/hooks/*"], "lib is the bottom layer: no UI, hooks or features."),
  layer(["src/features/**"], ["@/app/*"], "Features don't depend on routes."),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
