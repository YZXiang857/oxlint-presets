const OPENING = new Set(["(", "[", "{"]);
const CLOSING = new Set([")", "]", "}"]);
/**
 * No blank line right after an opening `(`, `[`, `{` or JSX tag, nor right before the closing one.
 * @stylistic/padded-blocks stops at blocks, class bodies and switch bodies, so a parenthesised `return (...)`,
 * call arguments, object and array literals and JSX children can still be padded. This covers every pair, blocks
 * included, which is why that rule is not enabled next to it.
 * A comment sharing the delimiter's line counts as part of it: the blank line is looked for past the comment.
 */
const rule = {
    meta: {
        type: "layout",
        docs: { description: "Disallow blank lines at the start and end of brackets and JSX tags" },
        fixable: "whitespace",
        schema: [],
        messages: { padded: "Brackets and JSX tags must not be padded by blank lines." },
    },
    create(context) {
        const sourceCode = context.sourceCode;
        const text = sourceCode.getText();
        const tokens = sourceCode.tokensAndComments;
        const reported = new Set();
        const isComment = (token) => token.type === "Line" || token.type === "Block";
        // `start` to `end` is whitespace only. The fix drops the blank lines and keeps the first break and the indent.
        const check = (start, end) => {
            const gap = text.slice(start, end);
            const firstBreak = gap.indexOf("\n");
            const lastBreak = gap.lastIndexOf("\n");
            // an empty pair is reached from both of its delimiters
            if (firstBreak === lastBreak || reported.has(start))
                return;
            reported.add(start);
            context.report({
                loc: { start: sourceCode.getLocFromIndex(start), end: sourceCode.getLocFromIndex(end) },
                messageId: "padded",
                fix: (fixer) => fixer.removeRange([start + firstBreak + 1, start + lastBreak + 1]),
            });
        };
        const checkBeside = (index, step) => {
            const pair = (i) => (step > 0 ? [tokens[i], tokens[i + 1]] : [tokens[i - 1], tokens[i]]);
            let [before, after] = pair(index);
            while (before && after && isComment(step > 0 ? after : before) && before.loc.end.line === after.loc.start.line) {
                index += step;
                [before, after] = pair(index);
            }
            if (before && after)
                check(before.range[1], after.range[0]);
        };
        const checkChildren = (node) => {
            const first = node.children[0];
            const last = node.children.at(-1);
            if (first?.type === "JSXText") {
                const leading = text.slice(first.range[0], first.range[1]).match(/^[ \t\r\n]*/)[0];
                check(first.range[0], first.range[0] + leading.length);
            }
            if (last?.type === "JSXText") {
                const trailing = text.slice(last.range[0], last.range[1]).match(/[ \t\r\n]*$/)[0];
                check(last.range[1] - trailing.length, last.range[1]);
            }
        };
        return {
            Program() {
                tokens.forEach((token, index) => {
                    if (token.type !== "Punctuator")
                        return;
                    if (OPENING.has(token.value))
                        checkBeside(index, 1);
                    else if (CLOSING.has(token.value))
                        checkBeside(index, -1);
                });
            },
            JSXElement: checkChildren,
            JSXFragment: checkChildren,
            JSXOpeningElement(node) {
                const first = node.attributes[0];
                if (!first)
                    return;
                const close = sourceCode.getLastToken(node, { skip: node.selfClosing ? 1 : 0 });
                check(sourceCode.getTokenBefore(first, { includeComments: true }).range[1], first.range[0]);
                check(sourceCode.getTokenBefore(close, { includeComments: true }).range[1], close.range[0]);
            },
        };
    },
};
export default rule;
