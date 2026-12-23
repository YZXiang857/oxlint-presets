import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "tooLong";
type Options = [{
    maxLength?: number;
}];
/**
 * A single-line JSX opening tag that runs past `maxLength` gets its props moved off the tag-name line. The fix only
 * breaks before the first prop: the tag is then multiline, so @stylistic's jsx-max-props-per-line,
 * jsx-first-prop-new-line, jsx-closing-bracket-location and jsx-wrap-multilines put one prop per line and wrap it.
 * A tag that is a JSX child is measured where jsx-one-expression-per-line moves it, on a line of its own. Anywhere
 * else (`{cond && <img … />}`, `return <span … />;`) nothing moves it, so it is also measured in place when only
 * closing punctuation follows it. Lines are measured as in lib/max-len.mjs, and only the outermost over-long
 * construct on a line is split.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
