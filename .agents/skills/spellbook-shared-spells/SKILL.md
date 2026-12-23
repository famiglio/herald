---
name: spellbook-shared-spells
description: Reuses @famiglio/shared-spells building blocks—ignore glob patterns, import sort groups, Conventional Commit types, and workspace package discovery—in custom configurations or scripts. Use when a project needs shared spellbook ignores, import groups, commit types, or workspace scopes outside the standard config packages.
license: MIT
compatibility: Needs Node.js and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/shared-spells'
---

# Use shared-spells

1. Check if one of the higher-level `@famiglio/*` config packages already covers the task (`eslint-plugin`, `prettier-config`, `cspell-config`, `commitlint-config`, or `cz-config`). Prefer those packages unless a custom config or script needs the shared primitives directly.

2. Install `@famiglio/shared-spells` as a dev dependency when a project file imports it directly (pnpm does not expose transitive dependencies):

   ```sh
   pnpm add -D @famiglio/shared-spells
   ```

3. Import only the subpath or root helper the file needs:
   - `@famiglio/shared-spells/ignores`: shared ignore glob patterns (`ignores`); copy read-only arrays before mutating, such as `[...ignores.all, 'fixtures/**']`.
   - `@famiglio/shared-spells/imports`: import groups for sorting.
   - `@famiglio/shared-spells/commit-types`: `COMMIT_TYPES`, `commitTypes`, `COMMIT_TYPE_DEFINITIONS` (subpath-only; not exported from root).
   - `@famiglio/shared-spells/workspace-scopes`: workspace commit scope list, `hasWorkspaceScopes`, and `createWorkspaceScopes({ cwd, extraScopes })` (subpath-only; not exported from root).
   - `@famiglio/shared-spells`: `listWorkspacePackages`, `discoverWorkspaceScopes`, `detectPackageManager`.

4. Call workspace discovery helpers only in config files or one-off scripts, never in hot runtime paths, because they invoke the package manager (`pnpm`/`npm`/`yarn`).

5. Verify the configuration or script that imports `@famiglio/shared-spells` by running the project's type-check and lint commands (`pnpm run lint:types` and `pnpm run lint`).
