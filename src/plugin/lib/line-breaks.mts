import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

/**
 * `findListGaps` gives the gaps still on one line after a list's opening token, each comma and before its close.
 * `buildFix` gives no fix when a gap holds a comment, which the line break would overwrite.
 */
export function createLineBreaks(sourceCode: Readonly<TSESLint.SourceCode>) {
  const text = sourceCode.getText();

  const findListGaps = (
    open: TSESTree.Token,
    items: readonly TSESTree.Node[],
    close: TSESTree.Token,
  ): TSESTree.Range[] => {
    const commas = items.slice(1).map((item) => {
      let comma = sourceCode.getTokenBefore(item)!;
      while (comma.value !== ",") comma = sourceCode.getTokenBefore(comma)!;
      return comma;
    });

    return [open, ...commas, sourceCode.getTokenBefore(close)!]
      .map((token) => [token, sourceCode.getTokenAfter(token)!])
      .filter(([before, after]) => before.loc.end.line === after.loc.start.line)
      .map(([before, after]): TSESTree.Range => [before.range[1], after.range[0]]);
  };

  const buildFix = (gaps: readonly TSESTree.Range[]): { fix?: TSESLint.ReportFixFunction } => {
    if (gaps.some(([start, end]) => text.slice(start, end).trim() !== "")) return {};
    return { fix: (fixer) => gaps.map((gap) => fixer.replaceTextRange(gap, "\n")) };
  };

  return { findListGaps, buildFix };
}
