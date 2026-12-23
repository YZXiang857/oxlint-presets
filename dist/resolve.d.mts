import type { OxlintConfig } from "oxlint";
/** The shape of a shipped JSON preset before it is resolved and absolutized. */
export type PresetSource = Omit<OxlintConfig, "extends"> & {
    $schema?: string;
    extends?: string[];
};
/** Loads one raw JSON preset by name. */
export type PresetLoader = (name: string) => PresetSource;
/**
 * Merges two configs the way oxlint does when it applies `extends`: plugins and ignore patterns
 * accumulate, rules and environment settings let the child win, overrides are appended.
 */
export declare const merge: (parent: OxlintConfig, child: OxlintConfig) => OxlintConfig;
/**
 * Joins configs in order, so `combine(react, tailwind)` gives the config a consumer passes to
 * `defineConfig`. Spreading two configs by hand would replace their rules instead of merging them.
 */
export declare const combine: (...configs: OxlintConfig[]) => OxlintConfig;
/** Resolves one JSON preset, and everything it extends, into a plain config object. */
export declare const definePreset: (load: PresetLoader, name: string) => OxlintConfig;
