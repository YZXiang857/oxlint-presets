/**
 * A comment trailing the closing `}` of an if / else chain goes on its own line above the `if`. curly's fix
 * leaves `if (x) return; // why` as `if (x) {\n return;\n} // why`, which reads as a note on the brace.
 */
const rule = {
    meta: {
        type: "layout",
        docs: { description: "Put a comment trailing an if block above the if statement" },
        fixable: "code",
        schema: [],
        messages: { above: "Move this comment above the if statement." },
    },
    create(context) {
        const sourceCode = context.sourceCode;
        const lines = sourceCode.getText().split("\n");
        return {
            IfStatement(node) {
                if (node.parent.type === "IfStatement" && node.parent.alternate === node)
                    return;
                const end = node.loc.end;
                const comment = sourceCode
                    .getAllComments()
                    .find((candidate) => candidate.range[0] >= node.range[1] && candidate.loc.start.line === end.line);
                if (!comment)
                    return;
                if (sourceCode.getText().slice(node.range[1], comment.range[0]).trim() !== "")
                    return;
                const line = lines[node.loc.start.line - 1];
                const indent = line.slice(0, line.length - line.trimStart().length);
                const leadsLine = node.loc.start.column === indent.length;
                context.report({
                    loc: comment.loc,
                    messageId: "above",
                    fix: leadsLine
                        ? (fixer) => [
                            fixer.insertTextBefore(node, `${sourceCode.getText(comment)}\n${indent}`),
                            fixer.removeRange([node.range[1], comment.range[1]]),
                        ]
                        : null,
                });
            },
        };
    },
};
export default rule;
