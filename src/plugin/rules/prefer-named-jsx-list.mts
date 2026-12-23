import type { TSESLint, TSESTree } from "@typescript-eslint/utils";

type MessageIds = "inline";
type Options = [];

const ITERATORS = new Set(["map", "flatMap"]);

const WRAPPERS = new Set(["TSAsExpression", "TSSatisfiesExpression", "TSNonNullExpression", "ParenthesizedExpression"]);

// `cond && list.map()` and `a ? list.map() : b` count as in the braces too
const PASSTHROUGH = new Set(["LogicalExpression", "ConditionalExpression", "ChainExpression", "ParenthesizedExpression"]);

// `ParenthesizedExpression` is an oxlint node @typescript-eslint's AST omits; every wrapper has an `expression`
// child, so unwrapping it here is still sound at runtime.
type WrapperExpression = TSESTree.TSAsExpression | TSESTree.TSSatisfiesExpression | TSESTree.TSNonNullExpression;

const isWrapper = (node: TSESTree.Expression): node is WrapperExpression => WRAPPERS.has(node.type);

const rule: TSESLint.RuleModule<MessageIds, Options> = {
  meta: {
    type: "suggestion",
    docs: { description: "Map a list rendered in JSX from a named const, not an inline array literal" },
    schema: [],
    messages: { inline: "Declare this list as a named const before the return and map the const." },
  },
  create(context) {
    return {
      CallExpression(node) {
        const callee = node.callee;
        if (callee.type !== "MemberExpression") return;
        if (callee.computed || !ITERATORS.has(callee.property.name)) return;

        let list: TSESTree.Expression = callee.object;
        while (isWrapper(list)) list = list.expression;
        if (list.type !== "ArrayExpression") return;

        let parent: TSESTree.Node = node.parent;
        while (PASSTHROUGH.has(parent.type)) parent = parent.parent!;
        if (parent.type !== "JSXExpressionContainer") return;

        context.report({
          node: callee.object,
          messageId: "inline",
        });
      },
    };
  },
};

export default rule;
