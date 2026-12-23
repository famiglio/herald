---
name: spellbook-eslint-plugin
description: Sets up, extends, and troubleshoots ESLint flat configs with @famiglio/eslint-plugin across JavaScript, TypeScript, JSON, Markdown, CSS, shell scripts, and Next.js. Use when the user creates or changes eslint.config.*, adds rule overrides or ignores, or fixes ESLint errors in a project using spellbook configs.
license: MIT
compatibility: Needs Node.js and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/eslint-plugin'
---

# Configure ESLint

1. See what the project already has:

   ```sh
   git ls-files | grep -iE 'eslint'
   cat package.json
   ```

   If the project has legacy `.eslintrc*` files, ask before replacing them with flat `eslint.config.mjs`.

2. Install the plugin and its peer dependencies (`eslint` 10.4 or later, `prettier` 3.7 or later, and `typescript` `>=4.8.4 <6.1.0`; do not replace TypeScript 6 with TypeScript 7 until `typescript-eslint` supports it, and keep the `@6`, because `typescript` alone installs 7):

   ```sh
   pnpm add -D @famiglio/eslint-plugin eslint prettier typescript@6
   ```

3. Choose one base configuration and write `eslint.config.mjs` in the project root:
   - `famiglio.configs.recommended` for any JavaScript, TypeScript, JSON, `package.json`, Markdown, CSS, or shell project.
   - `famiglio.configs.nextjs` for a Next.js app (`nextjs` already includes `recommended`; never include both).
   - Standalone configs (`javascript`, `json`, `package-json`, `markdown`, `css`, `shell-bash`, `ignores`, `prettier`) are also exposed on `famiglio.configs` and via `@famiglio/eslint-plugin/configs/<name>`.
   - `ignores` automatically loads `.gitignore` from `process.cwd()` when present alongside the shared ignore list, which has only generated and downloaded files: `AGENTS.md`, changesets and `.vscode/settings.json` are linted. If ESLint can start from another folder (a monorepo package or an editor), also add `includeIgnoreFile(path.join(import.meta.dirname, '.gitignore'), { gitignoreResolution: true })` from `eslint/config` to the root `eslint.config.mjs`.

   ```js
   /**
    * @file ESLint flat configuration for this project.
    * @see {@link https://eslint.org/docs/latest/use/configure/ | ESLint documentation}
    */

   import { defineConfig, globalIgnores } from 'eslint/config';
   import famiglio from '@famiglio/eslint-plugin';

   /**
    * @type {import('eslint').Linter.Config[]}
    */
   export default defineConfig([
     globalIgnores(['docs/standards/**/!(*.local).md']),
     famiglio.configs.recommended,
   ]);
   ```

   Put any project-specific ignores or overrides after `famiglio.configs.recommended`.

4. Add the scripts to `package.json`:

   ```json
   {
     "scripts": {
       ".cmd:eslint": "pnpm exec eslint --no-warn-ignored",
       "lint": "pnpm run .cmd:eslint .",
       "lint:fix": "pnpm run .cmd:eslint --fix ."
     }
   }
   ```

   `--no-warn-ignored` keeps ESLint quiet when Git hooks pass ignored files by name.

5. Check the project and fix issues at their cause:

   ```sh
   pnpm run lint
   pnpm run lint:fix
   ```

   Follow the rules enforced by `@famiglio/eslint-plugin`:
   - Start every `.js`, `.mjs`, `.cjs`, `.ts`, `.mts` and `.cts` file with a `/** @file ... */` JSDoc block: a missing one is an error.
   - Name files and folders in lowercase kebab-case.
   - Document exported functions, methods, interfaces, and classes with JSDoc, prefix unused variables with `_`, and let `eslint --fix` sort imports.
   - `@famiglio/eslint-plugin` runs Prettier as a rule, except on shell scripts, whose format `prettier --check` checks; read `git diff` after running `lint:fix`.
