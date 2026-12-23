import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
/**
 * The `?` and `:` of a ternary, and whether it is split: one of them starts a line, in it or in any ternary of the
 * chain it belongs to through branches (`a ? b : c ? d : e`).
 */
export declare function createTernary(sourceCode: Readonly<TSESLint.SourceCode>): {
    findOperators: (node: TSESTree.ConditionalExpression) => [TSESTree.Token, TSESTree.Token];
    startsLine: (token: TSESTree.Token) => boolean;
    isSplit: (node: TSESTree.Node) => boolean;
};
