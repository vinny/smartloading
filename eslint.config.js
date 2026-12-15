import js from "@eslint/js";
import globals from "globals";

export default [
	js.configs.recommended,
	{
		ignores: ["vendor/**", "node_modules/**", "**/*.min.js"],
	},
	{
		files: ["styles/all/template/js/smartloading.js"],
		languageOptions: {
			ecmaVersion: 2022,
			sourceType: "script",
			globals: {
				...globals.browser,
				phpbb: "readonly",
			},
		},
		rules: {
			"indent": ["error", "tab", { SwitchCase: 1 }],
			"quotes": ["error", "single", { avoidEscape: true }],
			"semi": ["error", "always"],
			"no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" }],
			"eqeqeq": ["error", "always"],
			"no-var": "error",
			"prefer-const": "error",
		},
	},
];
