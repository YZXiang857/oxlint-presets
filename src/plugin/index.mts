import type { TSESLint } from "@typescript-eslint/utils";

import arrayNewline from "./rules/array-newline.mjs";
import arrowBodyBlockOverMaxLen from "./rules/arrow-body-block-over-max-len.mjs";
import callArgumentsNewlineOverMaxLen from "./rules/call-arguments-newline-over-max-len.mjs";
import functionParamsNewlineMultiline from "./rules/function-params-newline-multiline.mjs";
import ifCommentAbove from "./rules/if-comment-above.mjs";
import jsxOneExpressionPerLineInlineSpace from "./rules/jsx-one-expression-per-line-inline-space.mjs";
import jsxPropsNewlineOverMaxLen from "./rules/jsx-props-newline-over-max-len.mjs";
import jsxWrapTernaryBranches from "./rules/jsx-wrap-ternary-branches.mjs";
import noExtraParensSkipMultilineInit from "./rules/no-extra-parens-skip-multiline-init.mjs";
import noPaddedDelimiters from "./rules/no-padded-delimiters.mjs";
import objectPropertyNewlineSkipShorthand from "./rules/object-property-newline-skip-shorthand.mjs";
import preferExplicitFragment from "./rules/prefer-explicit-fragment.mjs";
import preferNamedJsxList from "./rules/prefer-named-jsx-list.mjs";
import ternaryNewline from "./rules/ternary-newline.mjs";

/** The shape oxlint loads as a JS plugin under the `in-house/` prefix. */
export type Plugin = {
  meta: { name: string };
  rules: Record<string, TSESLint.AnyRuleModule>;
};

/** Shared layout rules, loaded by oxlint as a JS plugin under the `in-house/` prefix. */
const plugin: Plugin = {
  meta: { name: "in-house" },
  rules: {
    "array-newline": arrayNewline,
    "arrow-body-block-over-max-len": arrowBodyBlockOverMaxLen,
    "call-arguments-newline-over-max-len": callArgumentsNewlineOverMaxLen,
    "function-params-newline-multiline": functionParamsNewlineMultiline,
    "if-comment-above": ifCommentAbove,
    "jsx-one-expression-per-line-inline-space": jsxOneExpressionPerLineInlineSpace,
    "jsx-props-newline-over-max-len": jsxPropsNewlineOverMaxLen,
    "jsx-wrap-ternary-branches": jsxWrapTernaryBranches,
    "no-extra-parens-skip-multiline-init": noExtraParensSkipMultilineInit,
    "no-padded-delimiters": noPaddedDelimiters,
    "object-property-newline-skip-shorthand": objectPropertyNewlineSkipShorthand,
    "prefer-explicit-fragment": preferExplicitFragment,
    "prefer-named-jsx-list": preferNamedJsxList,
    "ternary-newline": ternaryNewline,
  },
};

export default plugin;
