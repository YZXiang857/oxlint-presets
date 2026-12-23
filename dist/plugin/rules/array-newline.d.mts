import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "tooLong";
type Options = [{
    maxLength?: number;
}];
/**
 * An array (literal or destructuring pattern) too long for one line gets one element per line: a single-line one that
 * runs past `maxLength`, or a multiline one of single-line elements that would run past it once joined. Any other
 * array is left to @stylistic/array-bracket-newline, which would join those back onto one line.
 * Lines are measured as in lib/max-len.mjs, and only the outermost over-long construct on a line is split; nested
 * ones are measured again once it is split.
 * The fix only inserts the missing line breaks: @stylistic's indent and comma-dangle then indent the elements and add
 * the trailing comma.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
