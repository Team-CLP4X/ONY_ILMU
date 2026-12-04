import firebaseRulesPlugin from "@firebase/eslint-plugin-security-rules";
import reactHooks from "eslint-plugin-react-hooks";
import typescriptParser from "@typescript-eslint/parser";

export default [
  {
    ignores: ["dist/**/*", "node_modules/**/*", "src/debug/**/*", "scripts/**/*"],
  },
  firebaseRulesPlugin.configs["flat/recommended"],
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parser: typescriptParser,
    },
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
];
