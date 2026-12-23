import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { OxlintConfig } from "oxlint";

import { parseJsonc } from "./jsonc.mjs";
import { combine, definePreset } from "./resolve.mjs";
import type { PresetSource } from "./resolve.mjs";

const cache = new Map<string, PresetSource>();

const load = (name: string): PresetSource => {
  let preset = cache.get(name);

  if (preset === undefined) {
    const file = fileURLToPath(new URL(`../${name}.json`, import.meta.url));

    preset = parseJsonc(readFileSync(file, "utf8")) as PresetSource;
    cache.set(name, preset);
  }

  return preset;
};

/** The framework-neutral preset: plain JS/TS, no React, no Tailwind. */
export const core: OxlintConfig = definePreset(load, "core");

/** `core` plus JSX layout, `jsx-a11y` and JSX prop order. */
export const react: OxlintConfig = definePreset(load, "react");

/** `core` plus the node plugin, the node environment and the relaxations a server needs. */
export const backend: OxlintConfig = definePreset(load, "backend");

/** Tailwind class hygiene, for use after `react`. */
export const tailwind: OxlintConfig = definePreset(load, "tailwind");

/** The four shipped presets, keyed by preset name. */
export const presets: {
  readonly core: OxlintConfig;
  readonly react: OxlintConfig;
  readonly backend: OxlintConfig;
  readonly tailwind: OxlintConfig;
} = { core, react, backend, tailwind };

/** Merges configs in order, so the later one's rules win instead of replacing the whole set. */
export { combine };

export default presets;
