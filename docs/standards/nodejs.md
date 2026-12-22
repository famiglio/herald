---
summary: A Node.js project says which versions it needs and what it publishes, so that it works in the same way on every computer.
---

# Node.js

These rules are about the base of a Node.js project: the versions, and the main fields of `package.json`. Other standards cover the [scripts](packagejson.md), the [dependencies](dependencies.md), the [code](javascript.md) and the [checks](quality-checks.md).

## Rules

### `exact-node-version`

`.nvmrc` **must** have the exact version of Node.js that the team and CI use.

**Why:** a problem that depends on the version then appears for everyone, or for nobody.

Good:

```text
26.15.1
```

Bad:

```text
lts/*
```

### `supported-node-versions`

`engines.node` **must** say the oldest version that the project supports.

**Why:** people get a clear warning, and not a strange error.

Good:

```json
{ "engines": { "node": ">=26" } }
```

Bad: the code needs Node.js 26, and only the README says so.

### `pinned-package-manager`

`packageManager` **must** have the exact version of pnpm.

**Why:** another version can write another lock file.

Good:

```json
{ "packageManager": "pnpm@12.28.0" }
```

Bad: everyone uses the version that they happen to have.

### `module-type`

`package.json` **must** have `"type": "module"`.

**Why:** Node.js then reads the `.js` files as ES modules.

Good:

```json
{ "type": "module" }
```

Bad: a project without `type`, where only the `.mjs` files can use `import`.

### `private-apps`

A project that we do not publish **must** have `"private": true`.

**Why:** nobody can then publish it by mistake.

Good:

```json
{ "name": "website", "private": true }
```

Bad: the code of a website is on npm, because someone ran `npm publish` in the wrong folder.

### `complete-package-info`

A package that we publish **must** have `description`, `license`, `repository`, `exports` and `files`.

**Why:** people see what it is and where it comes from, and get only the files that they need.

Good:

```json
{
  "name": "@famiglio/button",
  "description": "An accessible button for React.",
  "license": "MIT",
  "repository": "github:famiglio/spellbook",
  "exports": "./dist/index.js",
  "files": ["dist"]
}
```

Bad:

```json
{ "name": "@famiglio/button", "main": "dist/index.js" }
```

## Exceptions

A plugin for a program that reads only CommonJS does not need `module-type`. A package that is not imported, such as a command or a set of files, does not need `exports`.
