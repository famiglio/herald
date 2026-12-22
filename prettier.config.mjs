/**
 * @file Prettier configuration for this project.
 * @see {@link https://prettier.io/docs/configuration | Prettier config documentation}
 */

/**
 * @type {import('prettier').Config}
 */
export default {
  semi: true,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 80,
  tabWidth: 2,
  useTabs: false,
  arrowParens: 'always',
  endOfLine: 'lf',
  proseWrap: 'preserve',

  // Sorts package.json, and formats .editorconfig.
  plugins: ['prettier-plugin-packagejson', 'prettier-plugin-ini'],

  overrides: [
    {
      files: ['**/.editorconfig'],
      options: { parser: 'ini' },
    },
    {
      files: ['**/*.jsonc', '**/tsconfig*.json', '**/.vscode/*.json'],
      options: { parser: 'jsonc', trailingComma: 'all' },
    },
  ],
};
