import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
/**
 * Line measuring for the rules that split an over-long line, matching the repo's @stylistic/max-len: a line it skips
 * (a template or regex literal, a URL, a trailing comment) is skipped too. A rule spreads `visitors` into its own and
 * checks on `Program:exit`, once every skipped line is known.
 * Each `is…SplitFirst` tells whether its rule splits that construct, and `waitsForEnclosing` whether one of them sits
 * around a node on the same line, so that only the outermost construct is reported.
 */
export declare function createMaxLen(context: Readonly<TSESLint.RuleContext<string, readonly unknown[]>>): {
    maxLength: number;
    visitors: {
        TemplateLiteral: (node: TSESTree.Node) => void;
        Literal(node: TSESTree.BigIntLiteral | TSESTree.BooleanLiteral | TSESTree.NullLiteral | TSESTree.NumberLiteral | TSESTree.RegExpLiteral | TSESTree.StringLiteral): void;
    };
    stripTrailingComment: (line: number) => string;
    findCloseBracket: (node: TSESTree.ArrayExpression | TSESTree.ArrayPattern) => TSESTree.Token;
    findOpenParen: (node: TSESTree.CallExpression | TSESTree.NewExpression) => TSESTree.Token;
    countWrappingParens: (node: TSESTree.ArrowFunctionExpression) => number;
    findArrowToken: (node: TSESTree.ArrowFunctionExpression) => TSESTree.BooleanToken | TSESTree.IdentifierToken | TSESTree.JSXIdentifierToken | TSESTree.JSXTextToken | TSESTree.KeywordToken | TSESTree.NullToken | TSESTree.NumericToken | TSESTree.PrivateIdentifierToken | TSESTree.PunctuatorToken | TSESTree.RegularExpressionToken | TSESTree.StringToken | TSESTree.TemplateToken;
    isArraySplitFirst: (node: TSESTree.Node) => boolean;
    isCallSplitFirst: (node: TSESTree.Node) => boolean;
    isArrowSplitFirst: (node: TSESTree.Node) => boolean;
    isTernarySplitFirst: (node: TSESTree.Node) => boolean;
    isTagSplitFirst: (node: TSESTree.Node) => boolean;
    waitsForEnclosing: (node: TSESTree.Node) => boolean;
};
