import type { TSESLint } from "@typescript-eslint/utils";
type MessageIds = "explicit";
type Options = [];
/**
 * The `<></>` shorthand is kept for the root of a return: the whole expression of a `return` statement, or of an
 * arrow function's expression body. Anywhere else (a JSX variable, a ternary or `&&` branch, a prop value, a child of
 * another element, an array or an object) the fragment is written `<Fragment>` (or `<React.Fragment>`). There is no
 * fix, since the replacement needs `Fragment` imported from react.
 */
declare const rule: TSESLint.RuleModule<MessageIds, Options>;
export default rule;
