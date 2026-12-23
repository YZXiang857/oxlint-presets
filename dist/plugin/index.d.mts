import type { TSESLint } from "@typescript-eslint/utils";
/** The shape oxlint loads as a JS plugin under the `in-house/` prefix. */
export type Plugin = {
    meta: {
        name: string;
    };
    rules: Record<string, TSESLint.AnyRuleModule>;
};
/** Shared layout rules, loaded by oxlint as a JS plugin under the `in-house/` prefix. */
declare const plugin: Plugin;
export default plugin;
