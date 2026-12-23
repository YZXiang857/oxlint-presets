import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createMaxLen } from "../lib/max-len.mjs";

type MessageIds = "tooLong";
type Options = [{ maxLength?: number }];

/**
 * An arrow function whose expression body pushes the `=>` line past `maxLength` gets a block body:
 * `(x) => expr` becomes `(x) => {\nreturn expr;\n}`, dropping any parentheses around the body (jsx-wrap-multilines
 * puts them back around multiline JSX). Lines are measured as in lib/max-len.mjs, and only the outermost over-long
 * construct on a line is split. The fix leaves the indentation to @stylistic's indent.
 */
const rule: TSESLint.RuleModule<MessageIds, Options> = {
  meta: {
    type: "layout",
    docs: { description: "Give an arrow function a block body when its expression body makes the line too long" },
    fixable: "code",
    schema: [{ type: "object", properties: { maxLength: { type: "integer", minimum: 1 } }, additionalProperties: false }],
    messages: { tooLong: "This arrow function runs past {{maxLength}} characters; give it a block body." },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const text = sourceCode.getText();
    const { maxLength, visitors, countWrappingParens, findArrowToken, isArrowSplitFirst, waitsForEnclosing } =
      createMaxLen(context);
    const arrows: TSESTree.ArrowFunctionExpression[] = [];

    const check = (node: TSESTree.ArrowFunctionExpression) => {
      if (!isArrowSplitFirst(node) || waitsForEnclosing(node)) return;

      const parens = countWrappingParens(node);
      const head: TSESTree.Range = [findArrowToken(node).range[1], node.body.range[0]];
      const tail: TSESTree.Range = [node.body.range[1], node.range[1]];

      // a comment beside the dropped parentheses would be overwritten, so that arrow is reported without a fix
      const squeeze = (range: TSESTree.Range) => text.slice(range[0], range[1]).replace(/\s/g, "");
      const fixable = squeeze(head) === "(".repeat(parens) && squeeze(tail) === ")".repeat(parens);

      context.report({
        node,
        messageId: "tooLong",
        data: { maxLength },
        ...(fixable && {
          fix: (fixer) => [fixer.replaceTextRange(head, " {\nreturn "), fixer.replaceTextRange(tail, ";\n}")],
        }),
      });
    };

    return {
      ...visitors,
      ArrowFunctionExpression(node) {
        if (node.body.type !== "BlockStatement") arrows.push(node);
      },
      "Program:exit"() {
        arrows.forEach(check);
      },
    };
  },
};

export default rule;
