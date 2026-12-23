# oxlint-presets

Opinionated [oxlint](https://oxc.rs) presets for three kinds of project, plus 14 layout rules that
the built-in and `@stylistic` rule sets do not cover.

| Preset | For | Adds on top of `core` |
|---|---|---|
| `core` | libraries, CLIs, plain TS/JS | — |
| `react` | React apps | JSX layout, `jsx-a11y`, prop order |
| `backend` | Node services | `node` plugin, server relaxations |
| `tailwind` | opt-in, after `react` | Tailwind class hygiene |

They are installed straight from this repository — there is no registry release.

```sh
npm install -D github:YZXiang857/oxlint-presets#v0.2.0 oxlint oxlint-tsgolint typescript
```

Pinning a tag keeps installs reproducible; `main` follows the latest changes.

## Using a preset

The presets are distributed as config objects, so the recommended setup is an `oxlint.config.ts` at
the root of the project. Extending an imported object is the only way to reference a preset by
package name — oxlint's `.oxlintrc.json` `extends` accepts file paths only.

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";
import { backend } from "oxlint-presets";

export default defineConfig({
  ...backend,
  options: { typeAware: true, reportUnusedDisableDirectives: "warn" },
});
```

Spread the preset (`...backend`) rather than passing it to `extends: [backend]`: `extends` only
carries `rules`, `plugins` and `overrides`, while spreading also brings `jsPlugins`, `categories`
and `env`.

React, with Tailwind:

```ts
import { defineConfig } from "oxlint";
import { combine, react, tailwind } from "oxlint-presets";

export default defineConfig({
  ...combine(react, tailwind),
  settings: {
    "better-tailwindcss": { cwd: ".", entryPoint: "src/styles.css" },
  },
});
```

`combine` merges layers instead of letting the last spread overwrite the previous one's rules.

### `.oxlintrc.json` fallback

Projects that cannot use a TypeScript config (a standalone `oxlint` binary, or a monorepo whose
packages keep their own JSON configs) can extend the shipped JSON directly:

```json
{
  "extends": ["./node_modules/oxlint-presets/backend.json"],
  "env": { "node": true },
  "globals": { "fetch": "readonly", "Buffer": "readonly" }
}
```

Two things to know about this mode:

- The path into `node_modules` is required — `extends` cannot take `oxlint-presets/backend`.
- Only `rules`, `plugins`, `overrides` and `jsPlugins` come through the extension. `env`,
  `globals`, `settings`, `ignorePatterns`, `categories` and `options` are **not** inherited, so a
  JSON consumer repeats the few it needs (as `env`/`globals` above). The object form has no such
  restriction.

`oxlint.config.ts` requires the Node-based `oxlint` package and Node 22.18+. A package without
`"type": "module"` should call it `oxlint.config.mts` instead: Node otherwise warns about reparsing
the config as ESM.

## What the presets configure

`core` is the base: ESLint, TypeScript, import, promise, unicorn and oxc rules, `@stylistic`
formatting (2 spaces, double quotes, 120 columns, trailing commas), `correctness` as an error, and
the non-JSX `in-house/*` rules. It ignores `**/*.d.ts` and `**/dist/**`, and turns `no-undef` off
for TypeScript files, which the compiler already covers.

`react` extends `core` with the `react` and `jsx-a11y` plugins, `eslint-plugin-perfectionist` for
JSX prop order, the `@stylistic` JSX rules, and the JSX `in-house/*` rules. It sets the browser
environment.

`backend` extends `core` with the `node` plugin, the node environment, and the relaxations a server
needs: `eqeqeq` ignoring `null`, `no-void` and `no-eq-null` off, `no-underscore-dangle` allowing the
Prisma aggregate names (`_avg`, `_count`, `_def`, `_max`, `_min`, `_sum`), `node/no-path-concat` and
friends, `@typescript-eslint/no-floating-promises` as a warning, type-only imports off (decorator
metadata needs value imports), and the unsafe-typing rules relaxed in test files. It also declares
the Node runtime globals oxlint's `node` environment misses (`fetch`, `Buffer`, `URL`, timers…),
which only applies in object mode.

`tailwind` is rules only: `eslint-plugin-better-tailwindcss` and `eslint-plugin-tailwindcss`. It
needs a stylesheet, so a Tailwind project sets `settings.tailwindcss.cssConfigPath` or the
`better-tailwindcss.cwd` + `entryPoint` pair — without one the plugin fails with
`ENOENT … /src/style.css`.

## The `in-house/*` rules

They fill gaps the built-in and `@stylistic` rule sets leave: line-length driven wrapping, JSX
layout, and delimiter padding. All are fixable except `prefer-explicit-fragment`,
`prefer-named-jsx-list` and `jsx-wrap-ternary-branches`, whose fixes need an import or a judgment
call. Rules marked **react** come with the React layer.

| Rule | What it enforces |
|---|---|
| `in-house/array-newline` | Array elements on their own lines once the array is too long for one line |
| `in-house/arrow-body-block-over-max-len` | Give an arrow function a block body when its expression body overflows |
| `in-house/call-arguments-newline-over-max-len` | Call arguments on their own lines once the call line is too long |
| `in-house/function-params-newline-multiline` | One parameter per line as soon as any parameter spans lines |
| `in-house/if-comment-above` | A comment trailing an if block moves above the `if` instead of sitting next to the brace |
| `in-house/no-extra-parens-skip-multiline-init` | `@stylistic/no-extra-parens`, but `const x = (\n … \n);` stays legal |
| `in-house/no-padded-delimiters` | No blank line just inside `(`, `[`, `{` or a JSX tag |
| `in-house/object-property-newline-skip-shorthand` | `@stylistic/object-property-newline`, but `{ foo, bar }` stays on one line |
| `in-house/ternary-newline` | A split or over-long ternary puts `?` and `:` on their own lines |
| `in-house/jsx-one-expression-per-line-inline-space` **react** | One JSX child per line, with `{" "}` inline spacing where needed |
| `in-house/jsx-props-newline-over-max-len` **react** | Break JSX props onto their own lines when the tag overflows |
| `in-house/jsx-wrap-ternary-branches` **react** | Wrap a JSX ternary branch in parentheses when the other branch is wrapped |
| `in-house/prefer-explicit-fragment` **react** | `<>…</>` only as the root of a `return`; `<Fragment>` everywhere else |
| `in-house/prefer-named-jsx-list` **react** | Render a list from a named const, not an inline `[…].map()` in JSX |

The length-driven rules take `{ "maxLength": 120 }`; `array-newline` also takes `multiline`.

## Working on this repo

```sh
npm install
npm run build     # emit JavaScript and declarations into dist/
npm test          # fixtures for every preset plus resolver and packaging checks
npm run typecheck # check source, config, tests and fixtures in strict mode
npm run lint      # the repo lints itself with its own core preset
npm run check:pack
```

The presets are plain JSON (`core.json`, `react.json`, …), so every JSON tool can read them and
oxlint can extend them directly; `src/index.mts` reads and merges them into objects for the import
path.
The rule implementations live in `src/plugin` and are exercised by the fixtures rather than by the
preset they implement.

The package ships compiled `.mjs` and `.d.mts` files from `dist/`. Local installation, tests,
linting and packaging rebuild them automatically. The test runner executes `.mts` tests directly.

Consumers on `main` pick up changes on the next install; cut a `vX.Y.Z` tag for anything you want
pinned.

## Licence

MIT
