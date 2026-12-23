import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

import { createTernary } from "./ternary.mjs";

/**
 * Line measuring for the rules that split an over-long line, matching the repo's @stylistic/max-len: a line it skips
 * (a template or regex literal, a URL, a trailing comment) is skipped too. A rule spreads `visitors` into its own and
 * checks on `Program:exit`, once every skipped line is known.
 * Each `is…SplitFirst` tells whether its rule splits that construct, and `waitsForEnclosing` whether one of them sits
 * around a node on the same line, so that only the outermost construct is reported.
 */
export function createMaxLen(context: Readonly<TSESLint.RuleContext<string, readonly unknown[]>>) {
  const maxLength = (context.options[0] as { maxLength?: number } | undefined)?.maxLength ?? 120;
  const sourceCode = context.sourceCode;
  const lines = sourceCode.getText().split("\n");
  const { findOperators } = createTernary(sourceCode);

  const skippedLines = new Set<number>();
  const commentStarts = new Map<number, number>();

  lines.forEach((line, index) => {
    if (/[^:/?#]:\/\/[^?#]/u.test(line)) skippedLines.add(index + 1);
  });

  for (const comment of sourceCode.getAllComments()) {
    const line = comment.loc.end.line;
    if (lines[line - 1].slice(comment.loc.end.column).trim() !== "") continue;
    commentStarts.set(line, comment.loc.start.line === line ? comment.loc.start.column : 0);
  }

  const skipLines = (node: TSESTree.Node) => {
    for (let line = node.loc.start.line; line <= node.loc.end.line; line++) skippedLines.add(line);
  };

  const stripTrailingComment = (line: number) => lines[line - 1].slice(0, commentStarts.get(line)).trimEnd();

  const isOverLimit = (line: number) => !skippedLines.has(line) && stripTrailingComment(line).length > maxLength;

  const runsPast = (node: TSESTree.Node) => {
    if (node.loc.start.line !== node.loc.end.line) return false;
    return lines[node.loc.start.line - 1].length > maxLength && node.loc.end.column > maxLength;
  };

  const isArray = (node: TSESTree.Node): node is TSESTree.ArrayExpression | TSESTree.ArrayPattern =>
    node.type === "ArrayExpression" || node.type === "ArrayPattern";

  // an array pattern's type annotation comes after its `]`
  const findCloseBracket = (node: TSESTree.ArrayExpression | TSESTree.ArrayPattern): TSESTree.Token => {
    if (!("typeAnnotation" in node) || !node.typeAnnotation) return sourceCode.getLastToken(node)!;

    let token = sourceCode.getTokenBefore(node.typeAnnotation)!;
    while (token.value !== "]") token = sourceCode.getTokenBefore(token)!;
    return token;
  };

  // a pattern is measured with its type annotation, which moves to the `]` line once the pattern is split
  const isArraySplitFirst = (node: TSESTree.Node) => {
    if (!isArray(node) || !node.elements.length || !runsPast(node)) return false;
    // an array opened beyond the limit is not what makes the line long
    return sourceCode.getFirstToken(node)!.loc.end.column <= maxLength;
  };

  const findOpenParen = (node: TSESTree.CallExpression | TSESTree.NewExpression): TSESTree.Token => {
    let token = sourceCode.getTokenAfter(node.typeArguments ?? node.callee)!;
    while (token.value !== "(") token = sourceCode.getTokenAfter(token)!;
    return token;
  };

  const embedding = ["TemplateLiteral", "LogicalExpression", "BinaryExpression", "ConditionalExpression"];

  const isCallSplitFirst = (node: TSESTree.Node) => {
    if ((node.type !== "CallExpression" && node.type !== "NewExpression") || node.arguments.length < 2) return false;

    const isSingleLine = node.loc.start.line === node.loc.end.line;
    if (isSingleLine && (!runsPast(node) || (node.parent.type === "MemberExpression" && node.parent.object === node))) {
      return false;
    }

    const open = findOpenParen(node);
    // a call that starts beyond the limit is not what makes the line long
    if (open.loc.end.column > maxLength) return false;
    // a multiline call counts when its arguments already run past the limit on the line of its `(`
    if (!isSingleLine && (node.arguments[0].loc.start.line !== open.loc.end.line || !isOverLimit(open.loc.end.line))) {
      return false;
    }

    // inside one of these, something other than the call makes the line long
    for (
      let parent: TSESTree.Node | undefined = node.parent;
      parent && parent.loc.start.line === node.loc.start.line;
      parent = parent.parent
    ) {
      if (embedding.includes(parent.type)) return false;
    }
    return true;
  };

  const countWrappingParens = (node: TSESTree.ArrowFunctionExpression) => {
    let count = 0;
    while (sourceCode.getTokenBefore(node.body, { skip: count })!.value === "(") count++;
    return count;
  };

  const findArrowToken = (node: TSESTree.ArrowFunctionExpression) =>
    sourceCode.getTokenBefore(node.body, { skip: countWrappingParens(node) })!;

  const isArrowSplitFirst = (node: TSESTree.Node) => {
    if (node.type !== "ArrowFunctionExpression" || node.body.type === "BlockStatement") return false;

    const arrow = findArrowToken(node);
    const line = arrow.loc.end.line;
    if (!isOverLimit(line) || node.body.loc.start.line !== line) return false;
    // a block opened beyond the limit leaves the line as long, and an arrow ending inside it is not the cause
    if (arrow.loc.end.column + " {".length > maxLength) return false;
    return node.loc.end.line > line || node.loc.end.column > maxLength;
  };

  const isTernarySplitFirst = (node: TSESTree.Node) => {
    if (node.type !== "ConditionalExpression") return false;

    const line = node.loc.start.line;
    if (node.loc.end.line !== line || !isOverLimit(line) || node.loc.end.column <= maxLength) return false;
    // breaking before a `?` beyond the limit leaves the line as long
    return findOperators(node)[0].loc.start.column <= maxLength;
  };

  const isJsx = (node: TSESTree.Node) => node.type === "JSXElement" || node.type === "JSXFragment";

  // Measure the tag where it ends up once other rules have split its line: where it starts if it already leads
  // its line, otherwise one level in from the line's indent. The rest of the line is not its problem.
  const runsPastOnOwnLine = (node: TSESTree.JSXOpeningElement) => {
    const line = lines[node.loc.start.line - 1];
    const indent = line.length - line.trimStart().length;
    const start = node.loc.start.column === indent ? indent : indent + 2;
    return start + (node.range[1] - node.range[0]) > maxLength;
  };

  const runsPastInPlace = (node: TSESTree.JSXOpeningElement) => {
    const line = node.loc.start.line;
    if (!isOverLimit(line) || sourceCode.getTokenBefore(node.attributes[0])!.loc.end.column > maxLength) return false;

    const element = node.parent;
    const end = element.loc.end.line === line ? element.loc.end.column : node.loc.end.column;
    return /^[\s)}\];,]*$/u.test(lines[line - 1].slice(end));
  };

  // a tag that is not a JSX child is not moved to a line of its own, so it is also measured in place
  const isTagSplitFirst = (node: TSESTree.Node) => {
    if (node.type !== "JSXOpeningElement" || !node.attributes.length) return false;
    if (node.loc.start.line !== node.loc.end.line) return false;
    return runsPastOnOwnLine(node) || (!isJsx(node.parent.parent) && runsPastInPlace(node));
  };

  const waitsForEnclosing = (node: TSESTree.Node) => {
    for (let parent = node.parent; parent && parent.loc.start.line === node.loc.start.line; parent = parent.parent) {
      if (isArraySplitFirst(parent) || isCallSplitFirst(parent) || isTagSplitFirst(parent)) return true;
      if (isArrowSplitFirst(parent) || isTernarySplitFirst(parent)) return true;
    }
    return false;
  };

  return {
    maxLength,
    visitors: {
      TemplateLiteral: skipLines,
      Literal(node) {
        if ("regex" in node) skipLines(node);
      },
    } satisfies TSESLint.RuleListener,
    stripTrailingComment,
    findCloseBracket,
    findOpenParen,
    countWrappingParens,
    findArrowToken,
    isArraySplitFirst,
    isCallSplitFirst,
    isArrowSplitFirst,
    isTernarySplitFirst,
    isTagSplitFirst,
    waitsForEnclosing,
  };
}
