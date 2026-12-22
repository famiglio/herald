/**
 * @file ESLint flat configuration for this project.
 * @see {@link https://eslint.org/docs/latest/use/configure/ | ESLint config documentation}
 */

import { defineConfig, globalIgnores } from 'eslint/config';
import jsonPlugin from '@eslint/json';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([
  globalIgnores([
    // Famiglio's Rede Standards except *.local.md files
    'docs/standards/**/!(*.local).md',
  ]),

  famiglio.configs.recommended,
  {
    // tsconfig files allow comments and trailing commas.
    files: ['**/tsconfig*.json'],
    plugins: { json: jsonPlugin },
    language: 'json/jsonc',
    languageOptions: {
      allowTrailingCommas: true,
    },
    extends: ['json/recommended'],
  },
]);
