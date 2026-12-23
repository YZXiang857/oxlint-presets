import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
/**
 * `findListGaps` gives the gaps still on one line after a list's opening token, each comma and before its close.
 * `buildFix` gives no fix when a gap holds a comment, which the line break would overwrite.
 */
export declare function createLineBreaks(sourceCode: Readonly<TSESLint.SourceCode>): {
    findListGaps: (open: TSESTree.Token, items: readonly TSESTree.Node[], close: TSESTree.Token) => TSESTree.Range[];
    buildFix: (gaps: readonly TSESTree.Range[]) => {
        fix?: TSESLint.ReportFixFunction;
    };
};
