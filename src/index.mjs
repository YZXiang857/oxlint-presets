import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { parseJsonc } from "./jsonc.mjs";
import { combine, definePreset } from "./resolve.mjs";

const cache = new Map();

const load = (name) => {
  if (!cache.has(name)) {
    const file = fileURLToPath(new URL(`../${name}.json`, import.meta.url));

    cache.set(name, parseJsonc(readFileSync(file, "utf8")));
  }

  return cache.get(name);
};

export const core = definePreset(load, "core");
export const react = definePreset(load, "react");
export const backend = definePreset(load, "backend");
export const tailwind = definePreset(load, "tailwind");
export const presets = { core, react, backend, tailwind };

export { combine };

export default presets;
