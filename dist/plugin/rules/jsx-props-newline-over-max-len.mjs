import { createMaxLen } from "../lib/max-len.mjs";
/**
 * A single-line JSX opening tag that runs past `maxLength` gets its props moved off the tag-name line. The fix only
 * breaks before the first prop: the tag is then multiline, so @stylistic's jsx-max-props-per-line,
 * jsx-first-prop-new-line, jsx-closing-bracket-location and jsx-wrap-multilines put one prop per line and wrap it.
 * A tag that is a JSX child is measured where jsx-one-expression-per-line moves it, on a line of its own. Anywhere
 * else (`{cond && <img … />}`, `return <span … />;`) nothing moves it, so it is also measured in place when only
 * closing punctuation follows it. Lines are measured as in lib/max-len.mjs, and only the outermost over-long
 * construct on a line is split.
 */
const rule = {
    meta: {
        type: "layout",
        docs: { description: "Break the props of a JSX tag onto their own lines when the tag is too long" },
        fixable: "whitespace",
        schema: [{ type: "object", properties: { maxLength: { type: "integer", minimum: 1 } }, additionalProperties: false }],
        messages: { tooLong: "<{{name}}> is longer than {{maxLength}} characters; put its props on their own lines." },
    },
    create(context) {
        const sourceCode = context.sourceCode;
        const text = sourceCode.getText();
        const { maxLength, visitors, isTagSplitFirst, waitsForEnclosing } = createMaxLen(context);
        const tags = [];
        const check = (node) => {
            if (!isTagSplitFirst(node) || waitsForEnclosing(node))
                return;
            const first = node.attributes[0];
            const before = sourceCode.getTokenBefore(first);
            // Only plain text is moved off the `>` line: jsx-one-expression-per-line already moves elements and
            // expressions, and a second break at the same spot leaves a blank line. Text with a leading space stays put.
            const child = node.parent.children[0];
            const moveText = child?.type === "JSXText" && child.loc.start.line === node.loc.end.line && /^\S/.test(child.value);
            // a comment before the first prop would be overwritten, so that tag is reported without a fix
            const fixable = text.slice(before.range[1], first.range[0]).trim() === "";
            context.report({
                node,
                messageId: "tooLong",
                data: { maxLength, name: sourceCode.getText(node.name) },
                ...(fixable && {
                    fix: (fixer) => [
                        fixer.replaceTextRange([before.range[1], first.range[0]], "\n"),
                        ...(moveText ? [fixer.insertTextAfterRange(node.range, "\n")] : []),
                    ],
                }),
            });
        };
        return {
            ...visitors,
            JSXOpeningElement(node) {
                tags.push(node);
            },
            "Program:exit"() {
                tags.forEach(check);
            },
        };
    },
};
export default rule;
