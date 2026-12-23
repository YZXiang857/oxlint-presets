import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "padded";
type Options = [];
/**
 * No blank line right after an opening `(`, `[`, `{` or JSX tag, nor right before the closing one.
 * @stylistic/padded-blocks stops at blocks, class bodies and switch bodies, so a parenthesised `return (...)`,
 * call arguments, object and array literals and JSX children can still be padded. This covers every pair, blocks
 * included, which is why that rule is not enabled next to it.
 * A comment sharing the delimiter's line counts as part of it: the blank line is looked for past the comment.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
