import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = string;
type Options = [];
/** @stylistic/object-property-newline, except objects made only of shorthand properties: `{ foo, bar }` stays on one line. */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
