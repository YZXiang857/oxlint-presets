import { defineConfig } from "oxlint";

import { core } from "./dist/index.mjs";

// The repo lints itself with its own preset. Fixtures are intentionally broken, and the rule
// implementations under src/plugin are lint tooling exercised by the tests rather than by the
// preset they implement, so both are skipped.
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
});
