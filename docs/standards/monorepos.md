---
summary: The packages of one repository have clear borders, the same commands, and one version of each shared dependency.
---

# Monorepos

A monorepo holds several packages that change together. Without clear borders, every package ends up depending on every other one. These rules are for pnpm workspaces, with [Turborepo](https://turborepo.dev/) for the tasks. Each package follows [Node.js](nodejs.md) too.

## Rules

### `apps-and-packages`

What we run or deploy **must** be in `apps/`, and what other code installs must be in `packages/`. Each folder has the name of its package, without the scope.

**Why:** people see at once what can be reused.

Good:

```text
apps/website
packages/button
```

Bad:

```text
src/website
libs/misc/button-new
```

### `shared-catalog`

A dependency that several packages share **must** have its version in the catalog of `pnpm-workspace.yaml`, and each package **must** use `catalog:` instead of a direct version.

**Why:** all the packages use the same version, and an update changes one line.

Good:

```yaml
# pnpm-workspace.yaml
catalog:
  react: ^19.2.0
```

```json
{ "dependencies": { "react": "catalog:" } }
```

Bad: `button` uses React 19, and `menu` still uses React 18.

### `private-root`

The main `package.json` **must** be private, and have only the tools that work on the whole repository.

**Why:** nobody publishes it by mistake, and each package says what it needs.

Good:

```json
{ "name": "root", "private": true, "devDependencies": { "turbo": "^2.0.0" } }
```

Bad: the main `package.json` has `react`, for all the packages.

### `own-dependencies`

Each package **must** list everything that it imports in its own `package.json`.

**Why:** otherwise it works only inside this repository, and fails for the people who install it.

Good:

```sh
pnpm add --filter @famiglio/button clsx
```

Bad: `button` imports `clsx`, which only the main `package.json` lists.

### `imports-by-name`

A package **must** use another one by its name, with `workspace:*`, and not with a path to its files.

**Why:** the package can then change inside, without breaking the others.

Good:

```ts
import { Button } from '@famiglio/button';
```

Bad:

```ts
import { Button } from '../../button/src/button.tsx';
```

### `no-dependency-cycles`

A package **must not** depend on an app, or on a package that depends on it.

**Why:** there is no right order to build them, and no way to use one without the other.

Good:

```text
website -> menu -> button
```

Bad:

```text
menu -> button -> menu
```

### `same-package-scripts`

Every package **must** use the same names for the same scripts, such as `build`, `lint:types` and `test`.

**Why:** one command at the root runs the task everywhere.

Good:

```sh
pnpm turbo run test
```

Bad: `test` in one package, `unit` in another one.

### `declared-outputs`

Each Turborepo task **must** say which files it writes, in `outputs`. A task that changes source files must have no cache.

**Why:** Turborepo gives back only the files that it knows, and a missing one breaks the next task.

Good:

```json
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "lint:fix": { "cache": false }
  }
}
```

Bad:

```json
{ "tasks": { "build": {} } }
```

### `no-forced-cache`

You **must not** use `--force` to get around a wrong result of the cache. Correct the `inputs` or the `outputs` of the task.

**Why:** the same wrong result comes back for the next person.

Good: the task did not list a configuration file, so you add it to `inputs`.

Bad:

```sh
pnpm turbo run build --force
```

### `publish-with-pnpm`

A package of the workspace **must** be published with `pnpm publish`, or with a tool that uses it.

**Why:** pnpm replaces `workspace:` and `catalog:` with real versions. Other tools may leave them, and then nobody can install the package.

Good:

```sh
pnpm publish --filter @famiglio/button
```

Bad:

```sh
cd packages/button && npm publish
```

## Exceptions

A repository with only one package is not a monorepo, and follows only [Node.js](nodejs.md).
