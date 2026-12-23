/**
 * The `<></>` shorthand is kept for the root of a return: the whole expression of a `return` statement, or of an
 * arrow function's expression body. Anywhere else (a JSX variable, a ternary or `&&` branch, a prop value, a child of
 * another element, an array or an object) the fragment is written `<Fragment>` (or `<React.Fragment>`). There is no
 * fix, since the replacement needs `Fragment` imported from react.
 */
const rule = {
    meta: {
        type: "suggestion",
        docs: { description: "Use the <></> shorthand only as the root of a return" },
        schema: [],
        messages: { explicit: "Write <Fragment> here; <></> is only for the root of a return." },
    },
    create(context) {
        return {
            JSXFragment(node) {
                let outer = node;
                while (outer.parent.type === "ParenthesizedExpression")
                    outer = outer.parent;
                const parent = outer.parent;
                if (parent.type === "ReturnStatement")
                    return;
                if (parent.type === "ArrowFunctionExpression" && parent.body === outer)
                    return;
                context.report({
                    node: node.openingFragment,
                    messageId: "explicit",
                });
            },
        };
    },
};
export default rule;
