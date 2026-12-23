/**
 * Once one JSX branch of a ternary sits on lines of its own, in parentheses (as @stylistic/jsx-wrap-multilines puts a
 * multiline one), a single-line JSX branch beside it is wrapped the same way, so `) : <span />}` becomes
 * `) : (\n<span />\n)}`. Branches that are not JSX, such as `null`, stay as they are. The fix only adds the
 * parentheses and line breaks; @stylistic's indent then indents them.
 */
const rule = {
    meta: {
        type: "layout",
        docs: { description: "Wrap a JSX branch of a ternary in parentheses when the other branch is wrapped" },
        fixable: "code",
        schema: [],
        messages: { wrap: "The other branch of this ternary is wrapped; wrap this one in parentheses on their own lines too." },
    },
    create(context) {
        const sourceCode = context.sourceCode;
        const isJsx = (node) => node.type === "JSXElement" || node.type === "JSXFragment";
        const spansLines = (node) => node.loc.start.line !== node.loc.end.line;
        // only `?`, `:` or a wrapping `(` can come right before a branch
        const isWrapped = (node) => sourceCode.getTokenBefore(node).value === "(";
        const isOnOwnLines = (node) => {
            return spansLines(node) || (isWrapped(node) && sourceCode.getTokenBefore(node).loc.end.line < node.loc.start.line);
        };
        return {
            ConditionalExpression(node) {
                const branches = [node.consequent, node.alternate].filter(isJsx);
                if (!branches.some(isOnOwnLines))
                    return;
                for (const branch of branches) {
                    if (spansLines(branch) || isWrapped(branch))
                        continue;
                    context.report({
                        node: branch,
                        messageId: "wrap",
                        fix: (fixer) => [fixer.insertTextBefore(branch, "(\n"), fixer.insertTextAfter(branch, "\n)")],
                    });
                }
            },
        };
    },
};
export default rule;
