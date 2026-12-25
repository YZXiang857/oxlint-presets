# oxlint-presets

Opinionated [oxlint](https://oxc.rs) presets for libraries, React apps, Node services and
Playwright tests, plus 14 layout rules that the built-in and `@stylistic` rule sets do not cover.

| Preset | For | Adds on top of `core` |
|---|---|---|
| `core` | libraries, CLIs, plain TS/JS | — |
| `react` | React apps | JSX layout, `jsx-a11y`, prop order |
| `backend` | Node services | `node` plugin, server relaxations |
| `tailwind` | opt-in, after `react` | Tailwind class hygiene |

They are installed straight from this repository — there is no registry release.

```sh
npm install -D github:YZXiang857/oxlint-presets#v0.5.0 oxlint oxlint-tsgolint typescript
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
formatting (2 spaces, double quotes, 120 columns, trailing commas), `correctness` as an error, the
Jest and Playwright rules below on test files, and the non-JSX `in-house/*` rules. It ignores
`**/*.d.ts` and `**/dist/**`, and turns `no-undef` off for TypeScript files, which the compiler
already covers.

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

## Jest rules

`core` enables oxlint's built-in `jest` plugin for test files (`react` and `backend` inherit it)
and sets 49 of oxlint 1.96.0's 66 Jest rules. The override matches `**/*.test.*`,
`**/*.spec.*` and `**/__tests__/**`; keeping it there rather than in top-level `rules` means
the plugin and its rules stay off non-test files. That matters because several of the rules
(including `jest/require-hook` and `jest/prefer-each`) have no test-file guard in oxlint 1.96.0
and otherwise fire on application code.

Rules marked **default** are the 12 oxlint enables through its `correctness` category once the
plugin is on. The override sets 17 rules to `error` and the other 32 to `warn`, as listed below.

| Rule | Severity |
|---|---|
| `jest/consistent-test-it` | warn |
| `jest/expect-expect` **default** | error |
| `jest/no-alias-methods` | error |
| `jest/no-commented-out-tests` | warn |
| `jest/no-conditional-expect` **default** | error |
| `jest/no-conditional-in-test` | warn |
| `jest/no-confusing-set-timeout` | error |
| `jest/no-deprecated-functions` | error |
| `jest/no-disabled-tests` **default** | warn |
| `jest/no-done-callback` | error |
| `jest/no-duplicate-hooks` | error |
| `jest/no-export` **default** | error |
| `jest/no-focused-tests` **default** | warn |
| `jest/no-identical-title` | error |
| `jest/no-interpolation-in-snapshots` | error |
| `jest/no-jasmine-globals` | error |
| `jest/no-large-snapshots` | warn |
| `jest/no-mocks-import` | warn |
| `jest/no-standalone-expect` **default** | error |
| `jest/no-test-prefixes` | warn |
| `jest/no-test-return-statement` | warn |
| `jest/no-unneeded-async-expect-function` | warn |
| `jest/no-untyped-mock-factory` | warn |
| `jest/padding-around-all` | warn |
| `jest/prefer-comparison-matcher` | warn |
| `jest/prefer-each` | warn |
| `jest/prefer-equality-matcher` | warn |
| `jest/prefer-expect-resolves` | warn |
| `jest/prefer-hooks-in-order` | warn |
| `jest/prefer-importing-jest-globals` | warn |
| `jest/prefer-jest-mocked` | warn |
| `jest/prefer-mock-promise-shorthand` | warn |
| `jest/prefer-mock-return-shorthand` | warn |
| `jest/prefer-snapshot-hint` **default** | error |
| `jest/prefer-spy-on` | warn |
| `jest/prefer-strict-equal` | warn |
| `jest/prefer-to-be` | warn |
| `jest/prefer-to-contain` | warn |
| `jest/prefer-to-have-been-called` | warn |
| `jest/prefer-to-have-been-called-times` | warn |
| `jest/prefer-to-have-length` | warn |
| `jest/prefer-todo` | warn |
| `jest/require-hook` | warn |
| `jest/require-to-throw-message` **default** | warn |
| `jest/require-top-level-describe` | warn |
| `jest/valid-describe-callback` **default** | error |
| `jest/valid-expect` **default** | error |
| `jest/valid-expect-in-promise` **default** | error |
| `jest/valid-title` **default** | error (non-string `describe` / `test` names allowed) |

## Playwright rules

`core` loads `eslint-plugin-playwright` 2.12.3 and configures 51 of its 67 rules; `react` and
`backend` inherit them. In total `core` sets 17 Playwright rules to `error` and 34 to `warn`; none
are off. A Playwright rule that has the same name as a Jest rule follows Jest's severity, as with
`expect-expect`, `no-conditional-expect`, `no-duplicate-hooks`, `no-export` and
`no-identical-title`.

The Playwright rules live in a test-file override matching `**/*.test.*`, `**/*.spec.*` and
`**/__tests__/**`, the same files as the Jest override. They do not run on application code or
on Playwright page objects and helpers outside those paths. Projects that keep such files in the
suite can add their paths to that override.

`core`'s built-in Jest rules use the same file patterns, so both rule sets run on Playwright specs.
Use narrower file-scoped overrides to keep Jest on unit tests and Playwright rules on its own
tests when a repository uses both frameworks. The Playwright rules do not disable or replace the
Jest override.

| Rule | Severity |
|---|---|
| `playwright/consistent-spacing-between-blocks` | warn |
| `playwright/expect-expect` | error |
| `playwright/missing-playwright-await` | error |
| `playwright/no-commented-out-tests` | warn |
| `playwright/no-conditional-expect` | error |
| `playwright/no-conditional-in-test` | warn |
| `playwright/no-duplicate-hooks` | error |
| `playwright/no-duplicate-slow` | error |
| `playwright/no-element-handle` | warn |
| `playwright/no-eval` | warn |
| `playwright/no-export` | error |
| `playwright/no-focused-test` | error |
| `playwright/no-force-option` | warn |
| `playwright/no-get-by-title` | warn |
| `playwright/no-identical-title` | error |
| `playwright/no-nested-step` | warn |
| `playwright/no-networkidle` | error |
| `playwright/no-page-pause` | warn |
| `playwright/no-skipped-test` | warn |
| `playwright/no-slowed-test` | warn |
| `playwright/no-standalone-expect` | error |
| `playwright/no-test-return-statement` | warn |
| `playwright/no-unnecessary-assertions` | error |
| `playwright/no-unsafe-references` | error |
| `playwright/no-unused-locators` | warn |
| `playwright/no-useless-await` | warn |
| `playwright/no-useless-not` | warn |
| `playwright/no-wait-for-navigation` | warn |
| `playwright/no-wait-for-selector` | warn |
| `playwright/no-wait-for-timeout` | warn |
| `playwright/prefer-comparison-matcher` | warn |
| `playwright/prefer-equality-matcher` | warn |
| `playwright/prefer-hooks-in-order` | warn |
| `playwright/prefer-locator` | warn |
| `playwright/prefer-lowercase-title` | warn |
| `playwright/prefer-native-locators` | warn |
| `playwright/prefer-strict-equal` | warn |
| `playwright/prefer-to-be` | warn |
| `playwright/prefer-to-contain` | warn |
| `playwright/prefer-to-have-count` | warn |
| `playwright/prefer-to-have-length` | warn |
| `playwright/prefer-web-first-assertions` | warn |
| `playwright/require-hook` | warn |
| `playwright/require-to-pass-timeout` | warn |
| `playwright/require-to-throw-message` | warn |
| `playwright/require-top-level-describe` | warn |
| `playwright/valid-describe-callback` | error |
| `playwright/valid-expect` | error |
| `playwright/valid-expect-in-promise` | error |
| `playwright/valid-test-tags` | error |
| `playwright/valid-title` | error |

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

The package ships compiled `.mjs` and `.d.mts` files from `dist/`, which are committed so Git-based
installs work without a build step. Tests, linting, typechecking and packaging rebuild them
automatically; run `npm run build` and commit the result when changing `src/`. The test runner
executes `.mts` tests directly.

Consumers on `main` pick up changes on the next install; cut a `vX.Y.Z` tag for anything you want
pinned.

## Licence

MIT
