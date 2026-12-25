---
name: spellbook-configure-prettier
description: Sets up, extends, and troubleshoots Prettier with @famiglio/prettier-config, including plugin resolution, framework configs, and .prettierignore generation. Use when the user creates or changes prettier.config.*, adds a Prettier plugin, updates .prettierignore, or fixes formatting mismatches in a project that uses the @famiglio configs.
license: MIT
compatibility: Needs Node.js and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/prettier-config'
---

# Configure Prettier

1. See what the project already has:

   ```sh
   git ls-files | grep -iE 'prettier|pnpm-workspace'
   cat package.json
   ```

   If an old `.prettierrc*` exists, ask before replacing it with `prettier.config.mjs`.

2. Install `@famiglio/prettier-config` and Prettier (plus any framework plugins the project uses, such as `prettier-plugin-tailwindcss`, `prettier-plugin-astro`, `prettier-plugin-svelte`, `prettier-plugin-sql`, or `prettier-plugin-nginx`):

   ```sh
   pnpm add -D @famiglio/prettier-config prettier
   ```

3. Do not add `publicHoistPattern` for the plugins: the configurations list them by absolute path, so Prettier finds them with every package manager. If an old setup added it only for these plugins, it can go.

4. Copy `prettier.config.mjs` from the package to the project root. If the file already exists, compare the two with `diff` and merge by hand. When combining framework configs (`astro`, `svelte`, `tailwind`, `sql`, `nginx`, `multiline-arrays`), use `mergeConfigs` rather than spreading `plugins` arrays, and keep `prettier-plugin-tailwindcss` last: the file has comments that show where the plugins and the overrides go.

   ```sh
   cp -n node_modules/@famiglio/prettier-config/assets/prettier.config.mjs prettier.config.mjs
   ```

   Keep `printWidth`, `tabWidth`, and `endOfLine` unless the user asks to change them, because `@famiglio/ide-config` uses the same values. Format Prisma schemas with `prisma format` rather than a Prettier plugin.

5. Create `.prettierignore` from `@famiglio/prettier-config` if it does not exist, or ask before replacing an existing file (or compare and merge missing patterns by hand), then add project-specific ignore patterns at the end:

   ```sh
   cp node_modules/@famiglio/prettier-config/assets/.prettierignore .prettierignore
   ```

6. Add scripts to `package.json` and check formatting across the repository (`--ignore-unknown` skips unsupported file types):

   ```json
   {
     "scripts": {
       ".cmd:prettier": "pnpm exec prettier --ignore-unknown",
       "fmt": "pnpm run .cmd:prettier . --check",
       "fmt:fix": "pnpm run .cmd:prettier . --write"
     }
   }
   ```

   ```sh
   pnpm run fmt
   ```

   In projects that also use `@famiglio/eslint-plugin`, ESLint runs Prettier as a rule, so `pnpm lint:fix` also formats linted files.
