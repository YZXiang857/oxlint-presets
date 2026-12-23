import stylistic from "@stylistic/eslint-plugin";
const noExtraParens = stylistic.rules["no-extra-parens"];
/**
 * @stylistic/no-extra-parens, except a declaration's binary expression that spans several lines with its parentheses
 * on lines of their own: `const x = (\n…\n);`.
 */
const rule = {
    meta: noExtraParens.meta,
    create(context) {
        const sourceCode = context.sourceCode;
        const report = (descriptor) => {
            const node = descriptor.node;
            const isMultilineInit = node.type === "BinaryExpression" &&
                node.parent.type === "VariableDeclarator" &&
                node.parent.init === node &&
                node.loc.start.line !== node.loc.end.line &&
                sourceCode.getTokenBefore(node).loc.end.line < node.loc.start.line &&
                sourceCode.getTokenAfter(node).loc.start.line > node.loc.end.line;
            if (!isMultilineInit)
                context.report(descriptor);
        };
        // oxlint freezes `context.report`, so the rule gets a context that inherits the rest
        return noExtraParens.create(Object.create(context, { report: { value: report } }));
    },
};
export default rule;
