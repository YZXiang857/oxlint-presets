import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "inline" | "ownLine" | "contentOwnLine";
type Options = [{
    maxLength?: number;
    allow?: string;
}];
/**
 * @stylistic/jsx-one-expression-per-line, but a `{" "}` stays beside a one-line child before it when it fits, and
 * with `allow: "non-jsx"` text and expressions share a line unless a child element is on it.
 * Content after a space stays put, as a line break would drop the rendered space.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
