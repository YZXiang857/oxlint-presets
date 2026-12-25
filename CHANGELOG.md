# Changelog

## Unreleased

- `core` now loads `eslint-plugin-playwright` and configures 51 of its rules in a test-file
  override, inherited by `react` and `backend`. Rules with the same name as a Jest rule follow the
  Jest severity. There are 17 errors and 34 warnings.

## 0.4.0

- `core` now lets `jest/valid-title` accept non-string `describe` and `test` titles by enabling
  `ignoreTypeOfDescribeName` and `ignoreTypeOfTestName`. The rest of the rule's title checks
  remain errors.

## 0.3.1

- Commit the compiled JavaScript and type declarations from `dist/` so installs straight from
  Git include the package entry points. CI rebuilds `dist/` on `main` and commits it back when
  it changes; packaging rebuilds it through `prepack` instead of `prepare`.

## 0.3.0

- `core` now enables oxlint's built-in `jest` plugin and 49 `jest/*` rules (inherited by
  `react` and `backend`). The plugin and rules live in a test-file override covering
  `**/*.test.*`, `**/*.spec.*` and `**/__tests__/**`, so they never run on application code.
  The override sets 17 rules to `error` and 32 to `warn`.
- Migrated the presets and plugin to strict TypeScript. The package ships compiled JavaScript
  and generated type declarations from `dist/`.

## 0.2.0

- Renamed the custom rule prefix from `presets/` to `in-house/`, so rule IDs are now
  `in-house/array-newline` and friends. Breaking for `oxlint-disable` comments and rule keys that
  use the old prefix.
- The shipped presets are strict JSON now (comments were removed), so they parse with any JSON tool
  as well as with oxlint.

## 0.1.0

First release, extracted from a production monorepo.

- Three presets: `core` (framework-neutral), `react` (JSX, a11y, prop order) and `backend`
  (node plugin and the relaxations a server needs), plus an opt-in `tailwind` add-on.
- 14 layout rules under the `presets/` prefix, loaded as the package's own JS plugin.
- Consumable from git: `oxlint.config.ts` imports (`import { backend } from "oxlint-presets"`) or
  `.oxlintrc.json` `extends` paths into `node_modules`.
