import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "wrap";
type Options = [];
/**
 * Once one JSX branch of a ternary sits on lines of its own, in parentheses (as @stylistic/jsx-wrap-multilines puts a
 * multiline one), a single-line JSX branch beside it is wrapped the same way, so `) : <span />}` becomes
 * `) : (\n<span />\n)}`. Branches that are not JSX, such as `null`, stay as they are. The fix only adds the
 * parentheses and line breaks; @stylistic's indent then indents them.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
