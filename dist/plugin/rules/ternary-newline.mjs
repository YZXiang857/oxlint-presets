import { createLineBreaks } from "../lib/line-breaks.mjs";
import { createMaxLen } from "../lib/max-len.mjs";
import { createTernary } from "../lib/ternary.mjs";
/**
 * A ternary counts as split once a `?` or `:` in its chain of branches starts a line.
 * The fix only inserts line breaks; @stylistic's indent then indents them.
 */
const rule = {
    meta: {
        type: "layout",
        docs: { description: "Put a split or too long ternary's ? and : on their own lines, and its braces in a prop" },
        fixable: "whitespace",
        schema: [{ type: "object", properties: { maxLength: { type: "integer", minimum: 1 } }, additionalProperties: false }],
        messages: {
            split: "This ternary is split; put its {{operators}} on a line of its own too.",
            tooLong: "This ternary runs past {{maxLength}} characters; put ? and : on their own lines.",
            braces: "Put the braces around this split ternary on lines of their own.",
        },
    },
    create(context) {
        const sourceCode = context.sourceCode;
        const { maxLength, visitors, isTernarySplitFirst, waitsForEnclosing } = createMaxLen(context);
        const { findOperators, startsLine, isSplit } = createTernary(sourceCode);
        const { buildFix } = createLineBreaks(sourceCode);
        const ternaries = [];
        const check = (node) => {
            const split = isSplit(node);
            if (!split && (!isTernarySplitFirst(node) || waitsForEnclosing(node)))
                return;
            const missing = findOperators(node).filter((operator) => !startsLine(operator));
            if (!missing.length)
                return;
            const gaps = missing.map((operator) => [sourceCode.getTokenBefore(operator).range[1], operator.range[0]]);
            context.report({
                node,
                messageId: split ? "split" : "tooLong",
                data: { maxLength, operators: missing.map((operator) => operator.value).join(" and ") },
                ...buildFix(gaps),
            });
        };
        const checkBraces = (node) => {
            if (node.parent.type !== "JSXAttribute" || !isSplit(node.expression))
                return;
            const open = sourceCode.getFirstToken(node);
            const close = sourceCode.getLastToken(node);
            const first = sourceCode.getTokenAfter(open, { includeComments: true });
            const last = sourceCode.getTokenBefore(close, { includeComments: true });
            const gaps = [];
            if (first.loc.start.line === open.loc.end.line)
                gaps.push([open.range[1], first.range[0]]);
            if (last.loc.end.line === close.loc.start.line)
                gaps.push([last.range[1], close.range[0]]);
            if (!gaps.length)
                return;
            context.report({ node, messageId: "braces", ...buildFix(gaps) });
        };
        return {
            ...visitors,
            ConditionalExpression(node) {
                ternaries.push(node);
            },
            JSXExpressionContainer: checkBraces,
            "Program:exit"() {
                ternaries.forEach(check);
            },
        };
    },
};
export default rule;
