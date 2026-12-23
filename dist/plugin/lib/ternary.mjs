/**
 * The `?` and `:` of a ternary, and whether it is split: one of them starts a line, in it or in any ternary of the
 * chain it belongs to through branches (`a ? b : c ? d : e`).
 */
export function createTernary(sourceCode) {
    const findOperator = (after, value) => {
        let token = sourceCode.getTokenAfter(after);
        while (token.value !== value)
            token = sourceCode.getTokenAfter(token);
        return token;
    };
    const findOperators = (node) => [findOperator(node.test, "?"), findOperator(node.consequent, ":")];
    const startsLine = (token) => sourceCode.getTokenBefore(token, { includeComments: true }).loc.end.line < token.loc.start.line;
    const hasSplitOperator = (node) => {
        if (node.type !== "ConditionalExpression")
            return false;
        if (findOperators(node).some(startsLine))
            return true;
        return hasSplitOperator(node.consequent) || hasSplitOperator(node.alternate);
    };
    const isSplit = (node) => {
        if (node.type !== "ConditionalExpression")
            return false;
        let root = node;
        while (root.parent.type === "ConditionalExpression" && root.parent.test !== root)
            root = root.parent;
        return hasSplitOperator(root);
    };
    return { findOperators, startsLine, isSplit };
}
