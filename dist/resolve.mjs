import { fileURLToPath } from "node:url";
// This file lives in src/ (or its sibling dist/ build), so "../" is the package root the JSON presets sit in.
const ROOT = new URL("../", import.meta.url);
const unique = (values) => [...new Set(values)];
const EMPTY = {
    plugins: [],
    jsPlugins: [],
    ignorePatterns: [],
    rules: {},
    categories: {},
    env: {},
    settings: {},
    options: {},
    overrides: [],
};
/**
 * Merges two configs the way oxlint does when it applies `extends`: plugins and ignore patterns
 * accumulate, rules and environment settings let the child win, overrides are appended.
 */
export const merge = (parent, child) => ({
    ...parent,
    ...child,
    plugins: unique([...(parent.plugins ?? []), ...(child.plugins ?? [])]),
    jsPlugins: unique([...(parent.jsPlugins ?? []), ...(child.jsPlugins ?? [])]),
    ignorePatterns: unique([...(parent.ignorePatterns ?? []), ...(child.ignorePatterns ?? [])]),
    rules: {
        ...parent.rules,
        ...child.rules,
    },
    categories: {
        ...parent.categories,
        ...child.categories,
    },
    env: {
        ...parent.env,
        ...child.env,
    },
    settings: {
        ...parent.settings,
        ...child.settings,
    },
    options: {
        ...parent.options,
        ...child.options,
    },
    overrides: [...(parent.overrides ?? []), ...(child.overrides ?? [])],
});
/**
 * Joins configs in order, so `combine(react, tailwind)` gives the config a consumer passes to
 * `defineConfig`. Spreading two configs by hand would replace their rules instead of merging them.
 */
export const combine = (...configs) => configs.reduce(merge, EMPTY);
const presetName = (reference) => reference.replace(/^\.\//u, "").replace(/\.json$/u, "");
const toAbsolute = (plugin) => {
    return typeof plugin === "string" && plugin.startsWith(".") ? fileURLToPath(new URL(plugin, ROOT)) : plugin;
};
/**
 * A `./`-relative jsPlugins entry is resolved against the config file in oxlint's JSON mode, but
 * against the consumer's config directory once the preset is an imported object, which fails.
 * Absolute paths work in both modes and do not depend on the package name.
 */
const absolutize = (config) => ({
    ...config,
    jsPlugins: (config.jsPlugins ?? []).map(toAbsolute),
});
/** Resolves one JSON preset, and everything it extends, into a plain config object. */
export const definePreset = (load, name) => {
    const source = load(name);
    const { extends: references = [], $schema: _schema, ...own } = source;
    const inherited = references.reduce((config, reference) => merge(config, definePreset(load, presetName(reference))), EMPTY);
    return absolutize(merge(inherited, own));
};
