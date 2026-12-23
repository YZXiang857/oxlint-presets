import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = string;
type Options = [];
/**
 * @stylistic/no-extra-parens, except a declaration's binary expression that spans several lines with its parentheses
 * on lines of their own: `const x = (\n…\n);`.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
