import stylistic from "@stylistic/eslint-plugin";
const objectPropertyNewline = stylistic.rules["object-property-newline"];
/** @stylistic/object-property-newline, except objects made only of shorthand properties: `{ foo, bar }` stays on one line. */
const rule = {
    meta: objectPropertyNewline.meta,
    create(context) {
        const listeners = objectPropertyNewline.create(context);
        return {
            ...listeners,
            ObjectExpression(node) {
                if (node.properties.every((property) => property.type === "Property" && property.shorthand))
                    return;
                listeners.ObjectExpression?.(node);
            },
        };
    },
};
export default rule;
