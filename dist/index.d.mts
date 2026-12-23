import type { OxlintConfig } from "oxlint";
import { combine } from "./resolve.mjs";
/** The framework-neutral preset: plain JS/TS, no React, no Tailwind. */
export declare const core: OxlintConfig;
/** `core` plus JSX layout, `jsx-a11y` and JSX prop order. */
export declare const react: OxlintConfig;
/** `core` plus the node plugin, the node environment and the relaxations a server needs. */
export declare const backend: OxlintConfig;
/** Tailwind class hygiene, for use after `react`. */
export declare const tailwind: OxlintConfig;
/** The four shipped presets, keyed by preset name. */
export declare const presets: {
    readonly core: OxlintConfig;
    readonly react: OxlintConfig;
    readonly backend: OxlintConfig;
    readonly tailwind: OxlintConfig;
};
/** Merges configs in order, so the later one's rules win instead of replacing the whole set. */
export { combine };
export default presets;
