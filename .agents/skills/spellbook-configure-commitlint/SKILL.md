---
name: spellbook-configure-commitlint
description: Sets up Commitlint with @famiglio/commitlint-config to enforce Conventional Commits with workspace packages as scopes, wires it into Lefthook and CI, and guides writing passing commit messages. Use when the user creates or changes commitlint.config.*, sets up a commit-msg hook, asks which type or scope to use, or a commit is rejected in a project that uses the @famiglio configs.
license: MIT
compatibility: Needs Node.js and pnpm. Checking commits in a hook needs Git and Lefthook.
metadata:
  author: famiglio
  package: '@famiglio/commitlint-config'
---

# Configure Commitlint

1. See what the project already has:

   ```sh
   git ls-files | grep -iE 'commitlint|lefthook|husky'
   cat package.json
   ```

   If another Commitlint config (such as `.commitlintrc*`) exists, ask before replacing it: keep one `commitlint.config.mjs`.

2. Install the package, Commitlint, and its types as dev dependencies:

   ```sh
   pnpm add -D @famiglio/commitlint-config @commitlint/cli @commitlint/types
   ```

3. Copy `commitlint.config.mjs` from the package to the project root. If the file already exists, compare the two with `diff` and merge by hand.

   ```sh
   cp -n node_modules/@famiglio/commitlint-config/assets/commitlint.config.mjs commitlint.config.mjs
   ```

   If the project needs scopes that are not package names, such as `docs` or `deps`, use `export default createConfig({ scopes: ['docs', 'deps'] });` with `import { createConfig } from '@famiglio/commitlint-config';` instead, and pass the same scopes to `createConfig` of `@famiglio/cz-config`.

4. Check every commit message in Lefthook (under `commit-msg` in `.config/lefthook.yml` or `lefthook.yml`) and add scripts to `package.json`:

   ```yaml
   commit-msg:
     piped: true
     jobs:
       - name: 'lint:commit'
         run: 'pnpm exec commitlint --edit {1} --verbose'
   ```

   ```json
   {
     "scripts": {
       ".cmd:commitlint": "pnpm exec commitlint --verbose",
       "lint:commit": "pnpm run .cmd:commitlint --from origin/main --to HEAD"
     }
   }
   ```

5. Check that Commitlint loads the configuration and accepts a valid message:

   ```sh
   printf '%s\n' 'feat: add dark theme' | pnpm exec commitlint --verbose
   ```

6. When writing or fixing commit messages, first read the project's own rules: run `ls docs/standards`, and read `docs/standards/commit-messages.md` if it exists, and then `docs/standards/commit-messages.local.md`, which wins where the two differ. Then follow the rules enforced by `@famiglio/commitlint-config`:
   - Use `<type>(<scope>): <summary>` with an allowed type (`feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`).
   - Use a scope only when allowed: in a monorepo, use the changed package's `name`, `release` for version bumps, or an extra scope that `createConfig({ scopes })` adds; in a single-package repo, where any scope passes, use one only if the project already does.
   - Start the summary with a lowercase imperative verb with no trailing period, keep the header at most 100 characters, and wrap body and footer lines at 100 characters.
   - Include an emoji after `<type>:` only if `cz.config.mjs` enables `useEmoji: true`.
