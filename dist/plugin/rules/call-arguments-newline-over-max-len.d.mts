import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "tooLong";
type Options = [{
    maxLength?: number;
}];
/**
 * A single-line call (or `new`) with two or more arguments that runs past `maxLength` gets one argument per line;
 * @stylistic/max-len only reports the line. A call is left alone when something else makes its line long: it is
 * continued by a member access (`a(b, c).d()`), or it sits in a template literal or in a logical, binary or
 * conditional expression that starts on the same line.
 * A call spanning several lines (`it("…", async () => {`) is split the same way when its arguments already run past
 * the limit on the line of its `(`. Lines are measured as in lib/max-len.mjs, and only the outermost over-long
 * construct on a line is split; nested ones are measured again once it is split.
 * The fix only inserts line breaks: @stylistic's indent and comma-dangle then indent the arguments and add the
 * trailing comma.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
