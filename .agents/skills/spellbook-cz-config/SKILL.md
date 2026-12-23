---
name: spellbook-cz-config
description: Sets up and customizes the czg interactive commit prompt with @famiglio/cz-config so generated commit messages match @famiglio/commitlint-config types, scopes, and header limits. Use when the user creates or changes cz.config.*, adds a commit script, turns emoji on or off, or customizes prompt options in a project using spellbook configs.
license: MIT
compatibility: Needs Node.js and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/cz-config'
---

# Configure czg

1. See what the project already has:

   ```sh
   git ls-files | grep -iE 'cz\.config|commitizen|commitlint'
   cat package.json
   ```

   If `commitlint.config.mjs` is missing, set up `@famiglio/commitlint-config` too so Commitlint validates the messages that `czg` builds.

2. Install the package and `czg` as dev dependencies (no Commitizen package is needed):

   ```sh
   pnpm add -D @famiglio/cz-config czg
   ```

3. Write `cz.config.mjs` in the project root (`czg` discovers it automatically):

   ```js
   /**
    * @file czg commit prompt configuration for this project.
    * @see {@link https://cz-git.qbb.sh/config/ | czg cli config documentation}
    */

   import { definePrompt } from 'czg';
   import { config } from '@famiglio/cz-config';

   /**
    * @type {import('czg').CommitizenGitOptions}
    */
   export default definePrompt({
     ...config,
     // useEmoji: true,
   });
   ```

   Uncomment `useEmoji: true` only when the project wants emoji in commit messages. Keep `types`, `scopes`, and `maxHeaderLength` from `config` so messages continue to pass `@famiglio/commitlint-config`. If `commitlint.config.*` uses `createConfig({ scopes })`, spread `createConfig({ scopes })` from `@famiglio/cz-config` with the same scopes instead of `config`.

4. Add the hidden and public commit scripts to `package.json`:

   ```json
   {
     "scripts": {
       ".cmd:czg": "pnpm exec czg",
       "commit": "pnpm run .cmd:czg"
     }
   }
   ```

5. Let the user verify interactively by running `pnpm commit`. Never run `pnpm commit` or `czg` from an AI agent because it waits for interactive input; instead, write Conventional Commits messages directly with `git commit -m`.
