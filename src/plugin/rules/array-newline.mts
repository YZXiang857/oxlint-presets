import stylistic from "@stylistic/eslint-plugin";
import type { JSONSchema, TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createLineBreaks } from "../lib/line-breaks.mjs";
import { createMaxLen } from "../lib/max-len.mjs";

type MessageIds = "tooLong";
type Options = [{ maxLength?: number }];

type BorrowedListeners = Record<string, ((node: TSESTree.Node) => void) | undefined>;
type ArrayElement = TSESTree.Expression | TSESTree.SpreadElement | TSESTree.DestructuringPattern;

const arrayBracketNewline = stylistic.rules["array-bracket-newline"] as unknown as {
  meta?: {
    schema?: readonly JSONSchema.JSONSchema4[];
    messages?: Record<string, string>;
  };
  create: (context: unknown) => BorrowedListeners;
};

const schema = arrayBracketNewline.meta?.schema;
if (!Array.isArray(schema) || !schema[0]?.oneOf?.[1]) throw new Error("Missing array-bracket-newline options");
const bracketOptions = schema[0].oneOf![1] as JSONSchema.JSONSchema4ObjectSchema;

const isElement = (element: ArrayElement | null): element is ArrayElement => element != null;

/**
 * An array (literal or destructuring pattern) too long for one line gets one element per line: a single-line one that
 * runs past `maxLength`, or a multiline one of single-line elements that would run past it once joined. Any other
 * array is left to @stylistic/array-bracket-newline, which would join those back onto one line.
 * Lines are measured as in lib/max-len.mjs, and only the outermost over-long construct on a line is split; nested
 * ones are measured again once it is split.
 * The fix only inserts the missing line breaks: @stylistic's indent and comma-dangle then indent the elements and add
 * the trailing comma.
 */
const rule: TSESLint.RuleModule<MessageIds, Options> = {
  meta: {
    type: "layout",
    docs: { description: "Put the elements of an array on their own lines when it is too long for one line" },
    fixable: "whitespace",
    schema: [
      {
        ...bracketOptions,
        properties: {
          ...(bracketOptions.properties ?? {}),
          maxLength: { type: "integer", minimum: 1 } as JSONSchema.JSONSchema4,
        },
      },
    ],
    messages: {
      ...(arrayBracketNewline.meta?.messages ?? {}),
      tooLong: "This array runs past {{maxLength}} characters; put each element on its own line.",
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const { maxLength, visitors, stripTrailingComment, findCloseBracket, isArraySplitFirst, waitsForEnclosing } =
      createMaxLen(context);
    const { findListGaps, buildFix } = createLineBreaks(sourceCode);
    const listeners = arrayBracketNewline.create(context);
    const arrays: Array<TSESTree.ArrayExpression | TSESTree.ArrayPattern> = [];

    const tooLongJoined = (node: TSESTree.ArrayExpression | TSESTree.ArrayPattern) => {
      const elements = node.elements.filter(isElement);
      const close = findCloseBracket(node);
      if (node.loc.start.line === close.loc.end.line || elements.length === 0) return false;
      if (sourceCode.getCommentsInside(node).length) return false;
      if (elements.some((element) => element.loc.start.line !== element.loc.end.line)) return false;

      const joined = `[${elements.map((element) => sourceCode.getText(element)).join(", ")}]`;
      const rest = stripTrailingComment(close.loc.end.line).slice(close.loc.end.column);
      return node.loc.start.column + joined.length + rest.length > maxLength;
    };

    const split = (node: TSESTree.ArrayExpression | TSESTree.ArrayPattern) => {
      const gaps = findListGaps(sourceCode.getFirstToken(node)!, node.elements.filter(isElement), findCloseBracket(node));
      if (!gaps.length) return;

      context.report({ node, messageId: "tooLong", data: { maxLength }, ...buildFix(gaps) });
    };

    const check = (node: TSESTree.ArrayExpression | TSESTree.ArrayPattern) => {
      if (tooLongJoined(node)) {
        split(node);
        return;
      }

      if (node.type === "ArrayPattern") listeners.ArrayPattern?.(node);
      else listeners.ArrayExpression?.(node);
      if (isArraySplitFirst(node) && !waitsForEnclosing(node)) split(node);
    };

    return {
      ...listeners,
      ...visitors,
      ArrayExpression(node) {
        arrays.push(node);
      },
      ArrayPattern(node) {
        arrays.push(node);
      },
      "Program:exit"() {
        arrays.forEach(check);
      },
    };
  },
};

export default rule;
