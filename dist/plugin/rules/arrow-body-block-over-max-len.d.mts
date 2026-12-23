import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "tooLong";
type Options = [{
    maxLength?: number;
}];
/**
 * An arrow function whose expression body pushes the `=>` line past `maxLength` gets a block body:
 * `(x) => expr` becomes `(x) => {\nreturn expr;\n}`, dropping any parentheses around the body (jsx-wrap-multilines
 * puts them back around multiline JSX). Lines are measured as in lib/max-len.mjs, and only the outermost over-long
 * construct on a line is split. The fix leaves the indentation to @stylistic's indent.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
