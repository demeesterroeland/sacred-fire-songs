import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Lint ratchet (Epic 5.1, Story 5.1.1): existing `any`s are warnings so
      // `lint` can be a required CI check. `npm run lint` caps the warning
      // count (--max-warnings); lower the cap whenever warnings are removed.
      "@typescript-eslint/no-explicit-any": "warn",
      // React Compiler rules enabled by eslint-config-next 16.4: existing
      // violations are warnings under the same ratchet.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
    },
  },
  // #950: a plain `next/link` prefetches every link in view. AppLink is the one place that imports it.
  {
    files: ["{app,components,context,hooks,lib}/**/*.{ts,tsx}"],
    ignores: ["components/ui/app-link.tsx"],
    rules: {
      "no-restricted-imports": ["error", { paths: [{ name: "next/link", message: "Import AppLink from @/components/ui/app-link: it does not prefetch (#950)." }] }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Local-only folders (other worktrees, generated reports)
    ".worktrees/**",
    "graphify-out/**",
    "reports/**",
    ".stryker-tmp/**",
    "playwright-report/**",
    "test-results/**",
    "supabase/.temp/**",
  ]),
]);

export default eslintConfig;
