import js from "@eslint/js";
import globals from "globals";

export default [
	js.configs.recommended,
	{
		ignores: ["vendor/**", "node_modules/**"],
	},
	{
		files: ["**/*.js"],
		languageOptions: {
			ecmaVersion: 2022,
			sourceType: "script",
			globals: {
				...globals.browser,
				...globals.jquery,
				phpbb: "readonly",
				SmartLoadingSettings: "writable",
				SmartLoadingCache: "writable",
				SmartLoadingLoader: "writable",
				SmartLoadingHistory: "writable",
				SmartLoadingScrollRestoration: "writable",
				SmartLoadingObserver: "writable",
				ViewtopicProvider: "writable",
				ViewforumProvider: "writable",
				MinimapPlugin: "writable",
				ProgressBarPlugin: "writable",
				SkeletonPlugin: "writable",
				AdInjectorPlugin: "writable",
				SmartLoading: "writable",
				SmartLoadingPro: "writable",
			},
		},
		rules: {
			"indent": ["error", "tab", { SwitchCase: 1 }],
			"quotes": ["error", "single", { avoidEscape: true }],
			"semi": ["error", "always"],
			"no-redeclare": "off",
			"no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" }],
		},
	},
];
