import stylistic from "@stylistic/eslint-plugin";
const oneExpressionPerLine = stylistic.rules["jsx-one-expression-per-line"];
const schema = oneExpressionPerLine.meta.schema;
if (!Array.isArray(schema) || !schema[0])
    throw new Error("Missing jsx-one-expression-per-line options");
const oneExpressionOptions = schema[0];
const isJsxContainer = (node) => node.type === "JSXElement" || node.type === "JSXFragment";
/**
 * @stylistic/jsx-one-expression-per-line, but a `{" "}` stays beside a one-line child before it when it fits, and
 * with `allow: "non-jsx"` text and expressions share a line unless a child element is on it.
 * Content after a space stays put, as a line break would drop the rendered space.
 */
const rule = {
    meta: {
        ...oneExpressionPerLine.meta,
        docs: { description: "Require one JSX child per line, with a `{\" \"}` placed by the child before it" },
        schema: [
            {
                ...oneExpressionOptions,
                properties: {
                    ...(oneExpressionOptions.properties ?? {}),
                    maxLength: { type: "integer", minimum: 1 },
                },
            },
        ],
        messages: {
            ...oneExpressionPerLine.meta.messages,
            inline: "Put {{space}} at the end of the line before it.",
            ownLine: "Put {{space}} on a line of its own: the child before it is multiline or the line would be too long.",
            contentOwnLine: "<{{name}}> closes on another line; start its content on its own line too.",
        },
    },
    create(context) {
        const sourceCode = context.sourceCode;
        const text = sourceCode.getText();
        const maxLength = context.options[0]?.maxLength ?? 120;
        const allowsNonJsx = context.options[0]?.allow === "non-jsx";
        const isSpace = (node) => {
            if (node.type !== "JSXExpressionContainer")
                return false;
            return node.expression.type === "Literal" && node.expression.value === " ";
        };
        const isElement = (node) => node.type === "JSXElement" || node.type === "JSXFragment";
        // the first and last line of a child's content, past the whitespace around a text child
        const findLines = (node) => {
            const source = sourceCode.getText(node);
            const start = node.range[0] + source.match(/^[ \t\r\n]*/)[0].length;
            const end = node.range[1] - source.match(/[ \t\r\n]*$/)[0].length;
            return [sourceCode.getLocFromIndex(start).line, sourceCode.getLocFromIndex(end).line];
        };
        // text or an expression with no child element on its lines
        const isInRun = (node) => {
            if (!allowsNonJsx || isElement(node))
                return false;
            const parent = node.parent;
            if (!isJsxContainer(parent))
                return false;
            const [startLine, endLine] = findLines(node);
            return !parent.children.some((sibling) => {
                if (!isElement(sibling))
                    return false;
                const lines = findLines(sibling);
                return lines.includes(startLine) || lines.includes(endLine);
            });
        };
        // the child before a `{" "}`, past the whitespace that only breaks the line
        const findPrevious = (node) => {
            const parent = node.parent;
            if (!isJsxContainer(parent))
                return undefined;
            const siblings = parent.children;
            return siblings.slice(0, siblings.indexOf(node)).findLast((sibling) => {
                const source = sourceCode.getText(sibling);
                return sibling.type !== "JSXText" || !/^[ \t\r\n]*$/.test(source) || !source.includes("\n");
            });
        };
        const check = (node) => {
            const previous = findPrevious(node);
            if (!previous)
                return;
            // a text child ends at its last word; the line break after it is part of the text
            const end = previous.type === "JSXText"
                ? previous.range[1] - sourceCode.getText(previous).match(/[ \t\r\n]*$/)[0].length
                : previous.range[1];
            const gap = text.slice(end, node.range[0]);
            const isInline = !gap.includes("\n");
            const column = sourceCode.getLocFromIndex(end).column + (isInline ? gap.length : 0);
            const fits = column + sourceCode.getText(node).length <= maxLength;
            const isSingleLine = previous.type === "JSXText" || previous.loc.start.line === previous.loc.end.line;
            const belongsInline = isSingleLine && fits;
            if (isInline === belongsInline)
                return;
            // only whitespace holding a line break is removed, which JSX drops anyway
            context.report({
                node,
                messageId: belongsInline ? "inline" : "ownLine",
                data: { space: sourceCode.getText(node) },
                fix: (fixer) => (belongsInline ? fixer.removeRange([end, node.range[0]]) : fixer.insertTextBefore(node, "\n")),
            });
        };
        // jsx-one-expression-per-line would put every `{" "}` on a line of its own; `check` places those with a child
        // before them instead
        const report = (descriptor) => {
            const node = descriptor.node;
            if (isSpace(node) && findPrevious(node))
                return;
            if (!isInRun(node)) {
                context.report(descriptor);
                return;
            }
            // a run breaks only where it starts right against `>`, so its text and expressions stay on one line
            const parent = node.parent;
            if (!isJsxContainer(parent) || node !== parent.children[0] || !(/^\S/).test(sourceCode.getText(node))) {
                return;
            }
            context.report({ ...descriptor, fix: (fixer) => fixer.insertTextBefore(node, "\n") });
        };
        // an element without child elements, which jsx-one-expression-per-line skips with `allow: "non-jsx"`
        const checkContentStart = (node, opening, closing, name) => {
            const first = node.children[0];
            if (!first || !closing || opening.loc.end.line === closing.loc.start.line)
                return;
            if (node.children.some(isElement))
                return;
            // a JSXText node also covers the whitespace before its first word
            if (!(/^\S/).test(sourceCode.getText(first)))
                return;
            context.report({
                node: first,
                messageId: "contentOwnLine",
                data: { name },
                fix: (fixer) => fixer.insertTextBefore(first, "\n"),
            });
        };
        // oxlint freezes `context.report`, so the rule gets a context that inherits the rest
        const wrapped = Object.create(context, { report: { value: report } });
        const listeners = oneExpressionPerLine.create(wrapped);
        return {
            ...listeners,
            JSXElement(node) {
                listeners.JSXElement(node);
                checkContentStart(node, node.openingElement, node.closingElement, sourceCode.getText(node.openingElement.name));
            },
            JSXFragment(node) {
                listeners.JSXFragment(node);
                checkContentStart(node, node.openingFragment, node.closingFragment, "");
            },
            JSXExpressionContainer(node) {
                if (isSpace(node) && isJsxContainer(node.parent))
                    check(node);
            },
        };
    },
};
export default rule;
