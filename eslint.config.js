// @ts-check
const eslint = require("@eslint/js");
const { defineConfig } = require("eslint/config");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");
const prettier = require("eslint-plugin-prettier/recommended");

module.exports = defineConfig([
    {
        files: ["**/*.ts"],
        extends: [eslint.configs.recommended, tseslint.configs.recommended, angular.configs.tsRecommended, prettier],
        processor: angular.processInlineTemplates,
    },
    {
        files: ["**/*.html"],
        extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    },
    {
        files: ["**/*.html"],
        ignores: ["**/*inline-template-*.component.html"],
        extends: [prettier],
        rules: { "prettier/prettier": ["error", { parser: "angular" }] },
    },
]);
