# Changelog

## 0.1.0

First release, extracted from a production monorepo.

- Three presets: `core` (framework-neutral), `react` (JSX, a11y, prop order) and `backend`
  (node plugin and the relaxations a server needs), plus an opt-in `tailwind` add-on.
- 14 layout rules under the `presets/` prefix, loaded as the package's own JS plugin.
- Consumable from git: `oxlint.config.ts` imports (`import { backend } from "oxlint-presets"`) or
  `.oxlintrc.json` `extends` paths into `node_modules`.
