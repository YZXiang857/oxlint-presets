import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseJsonc } from "./jsonc.mjs";
import { combine, definePreset } from "./resolve.mjs";
const cache = new Map();
const load = (name) => {
    let preset = cache.get(name);
    if (preset === undefined) {
        const file = fileURLToPath(new URL(`../${name}.json`, import.meta.url));
        preset = parseJsonc(readFileSync(file, "utf8"));
        cache.set(name, preset);
    }
    return preset;
};
/** The framework-neutral preset: plain JS/TS, no React, no Tailwind. */
export const core = definePreset(load, "core");
/** `core` plus JSX layout, `jsx-a11y` and JSX prop order. */
export const react = definePreset(load, "react");
/** `core` plus the node plugin, the node environment and the relaxations a server needs. */
export const backend = definePreset(load, "backend");
/** Tailwind class hygiene, for use after `react`. */
export const tailwind = definePreset(load, "tailwind");
/** The four shipped presets, keyed by preset name. */
export const presets = { core, react, backend, tailwind };
/** Merges configs in order, so the later one's rules win instead of replacing the whole set. */
export { combine };
export default presets;
