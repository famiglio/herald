/**
 * @file ESLint configuration for this project.
 * @see {@link https://eslint.org/docs/latest/use/configure/ | ESLint config documentation}
 */

import path from 'node:path';

import { defineConfig, globalIgnores, includeIgnoreFile } from 'eslint/config';
import jsdoc from 'eslint-plugin-jsdoc';
import nodeDependencies from 'eslint-plugin-node-dependencies';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import js from '@eslint/js';
import json from '@eslint/json';
import markdown from '@eslint/markdown';

export default defineConfig([
  includeIgnoreFile(path.join(import.meta.dirname, '.gitignore'), {
    gitignoreResolution: true,
    name: 'project/gitignore',
  }),
  globalIgnores(
    ['**/CHANGELOG.md', '**/*.min.*', '**/*.d.ts', 'docs/standards/**'],
    'project/ignores',
  ),

  // JavaScript and TypeScript
  {
    name: 'project/javascript',
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    plugins: { 'simple-import-sort': simpleImportSort },
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      unicorn.configs.recommended,
      jsdoc.configs['flat/contents-typescript-flavor'],
      jsdoc.configs['flat/logical-typescript-flavor'],
    ],
    languageOptions: { globals: globals.node },
    rules: {
      // A leading underscore marks a variable or argument as unused on purpose.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      // Side effects, Node.js built-ins, packages, then relative imports.
      'simple-import-sort/exports': 'error',
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            [String.raw`^\u0000`],
            ['^node:'],
            ['^[a-z]', String.raw`^@\w`],
            [String.raw`^\.`],
          ],
        },
      ],

      'unicorn/filename-case': [
        'error',
        { case: 'kebabCase', ignore: ['__tests__'] },
      ],
      'unicorn/name-replacements': 'off',
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
      'unicorn/no-null': 'off',
      'unicorn/no-process-exit': 'off',
      'unicorn/no-top-level-side-effects': 'off',

      // Every file starts with an @file block; declarations are documented.
      'jsdoc/require-description': 'warn',
      'jsdoc/require-file-overview': [
        'error',
        {
          tags: {
            file: {
              initialCommentsOnly: true,
              mustExist: true,
              preventDuplicates: true,
            },
          },
        },
      ],
      'jsdoc/require-jsdoc': [
        'warn',
        {
          require: {
            ClassDeclaration: true,
            FunctionDeclaration: true,
            MethodDefinition: true,
          },
        },
      ],
    },
  },
  {
    name: 'project/commonjs',
    files: ['**/*.{cjs,cts}'],
    languageOptions: { globals: globals.commonjs },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      'unicorn/prefer-module': 'off',
    },
  },

  // JSON, JSON with comments, and JSON5
  {
    name: 'project/json',
    files: ['**/*.json'],
    ignores: ['**/package.json', '**/tsconfig*.json', '**/.vscode/*.json'],
    plugins: { json },
    language: 'json/json',
    extends: ['json/recommended'],
  },
  {
    name: 'project/jsonc',
    files: ['**/*.jsonc', '**/tsconfig*.json', '**/.vscode/*.json'],
    plugins: { json },
    language: 'json/jsonc',
    languageOptions: { allowTrailingCommas: true },
    extends: ['json/recommended'],
  },
  {
    name: 'project/json5',
    files: ['**/*.json5'],
    plugins: { json },
    language: 'json/json5',
    extends: ['json/recommended'],
  },

  // package.json: this plugin brings its own parser, so the JSON block skips it.
  {
    name: 'project/package-json',
    files: ['**/package.json'],
    extends: [nodeDependencies.configs['flat/recommended']],
  },

  // Markdown
  {
    name: 'project/markdown',
    files: ['**/*.md'],
    plugins: { markdown },
    language: 'markdown/gfm',
    languageOptions: { frontmatter: 'yaml' },
    extends: ['markdown/recommended'],
    rules: {
      // GitHub alerts, such as > [!WARNING], are not label references.
      'markdown/no-missing-label-refs': [
        'error',
        {
          allowLabels: ['!NOTE', '!TIP', '!IMPORTANT', '!WARNING', '!CAUTION'],
        },
      ],
    },
  },

  // Keep last: it turns off the rules that conflict with Prettier.
  {
    name: 'project/prettier',
    extends: [prettierRecommended],
  },
]);
