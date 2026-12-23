import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "multiline";
type Options = [];
/** The fix only inserts line breaks; @stylistic's indent and comma-dangle add the indent and trailing comma. */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
