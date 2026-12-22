---
summary: The scripts of a repository are tested TypeScript files that only check by default, so that anyone can run them without risk.
---

# Scripts

The files in `scripts/` automate the work on a repository. People trust them to change their files, so they follow these rules, [JavaScript](javascript.md) and [TypeScript](typescript.md). These rules are for Node.js projects.

## Rules

### `typescript-files`

A script **must** be a TypeScript file that Node.js runs directly, without a build.

**Why:** types catch mistakes before the script changes any file, and there is no build to forget.

Good:

```sh
node scripts/sync-node-version.ts
```

Bad:

```sh
tsc scripts/sync-node-version.ts && node scripts/sync-node-version.js
```

### `checked-types`

The project **must** check the types of its scripts with `lint:types`, tests included.

**Why:** Node.js removes the types without checking them, so a script with a type error still runs.

Good:

```json
{ "lint:types": "pnpm run .cmd:tsc --project tsconfig.json" }
```

Bad: a `tsconfig.json` that leaves `scripts/` out.

### `package-json-entry`

A script **must** have one `.script:<script-name>` entry in `package.json`, and the public scripts must call that entry.

**Why:** people never need to know the path of the file, and it can move without breaking their commands.

Good:

```json
{
  ".script:sync-node-version": "node scripts/sync-node-version.ts",
  "sync:version:node": "pnpm run .script:sync-node-version"
}
```

Bad: documentation that tells people to run `node scripts/sync-node-version.ts`.

### `check-without-flags`

A script without flags **must** only check, and exit with 1 when it finds a problem. It changes files only with `--fix`, whether it repairs them or moves them to newer versions.

**Why:** running it to see what it does is always safe, and CI can use it as a check.

Good:

```sh
node scripts/sync-node-version.ts       # only checks
node scripts/sync-node-version.ts --fix # changes the files
```

Bad:

```sh
node scripts/sync-node-version.ts --dry-run # changes the files without the flag
```

### `helpful-failure`

The message of a failed check **must** say what is wrong, and how to fix it. When `--fix` can do it, tell people to run the script again with `--fix`. Do not name a script of `package.json`.

**Why:** people can fix it at once, without reading the script. The message stays right when a name in `package.json` changes.

Good:

```text
Outdated:
  .nvmrc: 26.9.1 -> 26.15.0
Run this script again with --fix to update.
```

Bad:

```text
Error: check failed
```

### `test-next-to-script`

A script **must** have a test next to it, with the same name and `.test.ts`, written with [Vitest](https://vitest.dev/).

**Why:** a script with a bug can damage many files at once.

Good:

```text
scripts/sync-node-version.ts
scripts/sync-node-version.test.ts
```

Bad:

```text
scripts/sync-node-version.ts
tests/node.ts
```

### `tested-flags`

The tests of a script **must** check that it changes nothing without flags, and that `--fix` writes the right result. The other rules for tests are in [Testing](testing.md).

**Why:** these are the two promises of a script.

Good:

```ts
it('changes nothing without flags', () => {
  // ...
});

it('updates the version with --fix', () => {
  // ...
});
```

Bad: the tests only check that `--fix` ends without an error.

### `safe-import`

The work **must** be in exported functions, and importing a script **must not** run it.

**Why:** the test imports the functions, and must not start the real work.

Good:

```ts
export function planVersion(current: string): string {
  // ...
}

if (import.meta.main) {
  await main();
}
```

Bad:

```ts
export function planVersion(current: string): string {
  // ...
}

await main();
```

### `readable-errors`

When a script stops with an error, it **must** print only the message, and exit with 1.

**Why:** a list of internal calls hides the one line that people need.

Good:

```ts
try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
```

Bad:

```ts
await main();
```

### `checked-commands`

Before it does any work, a script **must** check that the external commands that it needs are installed. If one is missing, the script stops, and says which one, why it needs it, and where to get it.

**Why:** people know at once what to install. Without the check, the script stops halfway, with an error such as `spawnSync git ENOENT`.

Good:

```ts
requireCommand('git', {
  reason: 'The script needs it to list the changed files.',
  url: 'https://git-scm.com/downloads',
});
const files = execFileSync('git', ['diff', '--name-only']);
```

Bad:

```ts
const files = execFileSync('git', ['diff', '--name-only']);
```

## Exceptions

- `checked-commands` is not for Node.js itself, or for the packages in `package.json`: `pnpm install` installs them.
- If only one flag needs a command, the script checks for it only when people use that flag.
- A helper that only other scripts import goes in `scripts/lib/`. It has a test next to it, but no entry in `package.json` and no flags.
