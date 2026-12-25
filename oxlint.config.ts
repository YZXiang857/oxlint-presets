import { defineConfig } from "oxlint";

import { core } from "./dist/index.mjs";

// This repository's tests use Node's test runner, not Playwright's.
const playwrightRulesOff = Object.fromEntries(
  (core.overrides ?? [])
    .flatMap((override) => Object.keys(override.rules ?? {}))
    .filter((rule) => rule.startsWith("playwright/"))
    .map((rule) => [rule, "off"] as const),
);

// The repo lints itself with its own preset. Fixtures are intentionally broken, the rule
// implementations under src/plugin are lint tooling exercised by the tests rather than by the
// preset they implement, and the tests are not Playwright specs, so all three are skipped.
export default defineConfig({
  ...core,
  ignorePatterns: [...(core.ignorePatterns ?? []), "tests/fixtures/**", "src/plugin/**"],
  env: {
    node: true,
    es2024: true,
  },
  options: {
    reportUnusedDisableDirectives: "warn",
  },
  overrides: [
    ...(core.overrides ?? []),
    {
      files: ["tests/**/*.mts"],
      rules: playwrightRulesOff,
    },
  ],
});
