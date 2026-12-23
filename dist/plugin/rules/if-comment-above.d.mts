import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "above";
type Options = [];
/**
 * A comment trailing the closing `}` of an if / else chain goes on its own line above the `if`. curly's fix
 * leaves `if (x) return; // why` as `if (x) {\n return;\n} // why`, which reads as a note on the brace.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
