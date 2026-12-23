import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createLineBreaks } from "../lib/line-breaks.mjs";
import { createMaxLen } from "../lib/max-len.mjs";

type MessageIds = "tooLong";
type Options = [{ maxLength?: number }];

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
const rule: TSESLint.RuleModule<MessageIds, Options> = {
  meta: {
    type: "layout",
    docs: { description: "Put the arguments of a call on their own lines when its line is too long" },
    fixable: "whitespace",
    schema: [{ type: "object", properties: { maxLength: { type: "integer", minimum: 1 } }, additionalProperties: false }],
    messages: { tooLong: "This call runs past {{maxLength}} characters; put each argument on its own line." },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const { maxLength, visitors, findOpenParen, isCallSplitFirst, waitsForEnclosing } = createMaxLen(context);
    const { findListGaps, buildFix } = createLineBreaks(sourceCode);
    const calls: Array<TSESTree.CallExpression | TSESTree.NewExpression> = [];

    const check = (node: TSESTree.CallExpression | TSESTree.NewExpression) => {
      if (!isCallSplitFirst(node) || waitsForEnclosing(node)) return;

      const gaps = findListGaps(findOpenParen(node), node.arguments, sourceCode.getLastToken(node)!);
      context.report({ node, messageId: "tooLong", data: { maxLength }, ...buildFix(gaps) });
    };

    return {
      ...visitors,
      CallExpression(node) {
        calls.push(node);
      },
      NewExpression(node) {
        calls.push(node);
      },
      "Program:exit"() {
        calls.forEach(check);
      },
    };
  },
};

export default rule;
