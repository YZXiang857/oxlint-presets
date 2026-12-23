import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createLineBreaks } from "../lib/line-breaks.mjs";

type MessageIds = "multiline";
type Options = [];

const NODE_TYPES = [
  "ArrowFunctionExpression",
  "FunctionDeclaration",
  "FunctionExpression",
  "TSCallSignatureDeclaration",
  "TSConstructSignatureDeclaration",
  "TSConstructorType",
  "TSDeclareFunction",
  "TSEmptyBodyFunctionExpression",
  "TSFunctionType",
  "TSMethodSignature",
] as const;

/** A node with a parameter list; every visitor this rule registers is one of them. */
type FunctionLikeNode = { params: readonly TSESTree.Node[] };

/** The fix only inserts line breaks; @stylistic's indent and comma-dangle add the indent and trailing comma. */
const rule: TSESLint.RuleModule<MessageIds, Options> = {
  meta: {
    type: "layout",
    docs: { description: "Put each parameter on its own line when one of them spans several lines" },
    fixable: "whitespace",
    schema: [],
    messages: { multiline: "A parameter spans several lines; put each parameter on its own line." },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const { findListGaps, buildFix } = createLineBreaks(sourceCode);

    const check = (node: FunctionLikeNode) => {
      const { params } = node;
      if (params.length < 2 || params.every((param) => param.loc.start.line === param.loc.end.line)) return;

      let open = sourceCode.getTokenBefore(params[0])!;
      while (open.value !== "(") open = sourceCode.getTokenBefore(open)!;
      let close = sourceCode.getTokenAfter(params.at(-1)!)!;
      while (close.value !== ")") close = sourceCode.getTokenAfter(close)!;

      const gaps = findListGaps(open, params, close);
      if (!gaps.length) return;

      context.report({ loc: { start: open.loc.start, end: close.loc.end }, messageId: "multiline", ...buildFix(gaps) });
    };

    return Object.fromEntries(NODE_TYPES.map((type) => [type, check]));
  },
};

export default rule;
