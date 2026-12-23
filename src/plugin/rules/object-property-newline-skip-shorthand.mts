import stylistic from "@stylistic/eslint-plugin";
import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

type MessageIds = string;
type Options = [];

type BorrowedListeners = Record<string, ((node: TSESTree.Node) => void) | undefined>;

const objectPropertyNewline = stylistic.rules["object-property-newline"] as unknown as {
  meta: TSESLint.RuleMetaData<string, unknown, Options>;
  create: (context: unknown) => BorrowedListeners;
};

/** @stylistic/object-property-newline, except objects made only of shorthand properties: `{ foo, bar }` stays on one line. */
const rule: TSESLint.RuleModule<MessageIds, Options> = {
  meta: objectPropertyNewline.meta,
  create(context) {
    const listeners = objectPropertyNewline.create(context);

    return {
      ...listeners,
      ObjectExpression(node) {
        if (node.properties.every((property) => property.type === "Property" && property.shorthand)) return;
        listeners.ObjectExpression?.(node);
      },
    };
  },
};

export default rule;
