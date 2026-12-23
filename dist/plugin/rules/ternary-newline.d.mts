import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "split" | "tooLong" | "braces";
type Options = [{
    maxLength?: number;
}];
/**
 * A ternary counts as split once a `?` or `:` in its chain of branches starts a line.
 * The fix only inserts line breaks; @stylistic's indent then indents them.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
