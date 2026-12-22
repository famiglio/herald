---
summary: JavaScript and TypeScript files are ES modules with clear comments, so that they run everywhere and explain themselves.
---

# JavaScript

These rules are for every JavaScript and TypeScript file that people write, configuration files and tests included. The files then run in Node.js, in browsers and in other tools, and a reader understands a file before reading its code.

TypeScript files follow the rules of [TypeScript](typescript.md) too.

## Rules

### `documented-files`

A file **must** start with an `@file` comment that says what it is for.

**Why:** people know whether it is the right file without reading the code.

Good:

```js
/**
 * @file Compares the Node.js version of `.nvmrc` with the latest release.
 */
```

Bad:

```js
// version stuff
```

### `documented-functions`

Each function and class that has a name **must** have a JSDoc comment that starts with a sentence about what it does or is.

**Why:** editors show this comment wherever the code is used.

Good:

```js
/**
 * Reads the major of an exact version.
 *
 * @param {string} version - A version, such as `26.15.0`.
 * @returns {number | undefined} The major, or `undefined` for a range.
 */
function parseMajor(version) {
  // ...
}
```

Bad:

```js
/** parseMajor */
function parseMajor(version) {
  // ...
}
```

### `types-in-jsdoc`

In a JavaScript file, the JSDoc comment of a function **must** have the types of its parameters and of its result.

**Why:** JavaScript has no other place for them, and editors use them to find mistakes.

Good:

```js
/**
 * Counts the files of a folder.
 *
 * @param {string} folder - The path of the folder.
 * @returns {number} How many files it has.
 */
```

Bad:

```js
/**
 * Counts the files of a folder.
 *
 * @param folder - The path of the folder.
 * @returns How many files it has.
 */
```

### `no-history-comments`

A comment **must not** hold authors, dates, versions or a list of changes.

**Why:** Git records them, and a comment soon becomes wrong.

Good:

```js
/**
 * @file Reads the settings of the theme.
 */
```

Bad:

```js
/**
 * @file Reads the settings of the theme.
 * @author Ada
 * @version 1.2, fixed the colors
 */
```

### `es-modules`

A file **must** be an ES module. `require()` and `module.exports` are only for a `.cjs` or `.cts` file that a tool needs.

**Why:** ES modules work in Node.js, in browsers and in every modern tool.

Good:

```js
import { parse } from 'yaml';

export function readSettings() {
  // ...
}
```

Bad:

```js
const { parse } = require('yaml');

module.exports = { readSettings };
```

### `import-extensions`

A relative import **must** have the extension of the file that runs: `.ts` when Node.js runs the TypeScript file, and `.js` when the project compiles it first.

**Why:** Node.js does not guess the extension, and stops with an error.

Good:

```ts
import { readVersion } from './read-version.ts';
```

Bad:

```ts
import { readVersion } from './read-version';
```

### `node-prefix`

The import of a module that is part of Node.js **must** have the `node:` prefix.

**Why:** it is clear that the module is not a package, and no package can take its place.

Good:

```js
import { readFileSync } from 'node:fs';
```

Bad:

```js
import { readFileSync } from 'fs';
```

### `no-import-effects`

Importing a file **must not** start any work, such as writing files or calling a server. Only the file that people run does it, behind `import.meta.main`.

**Why:** tests and other files can then import the functions safely.

Good:

```js
export async function publish() {
  // ...
}

if (import.meta.main) {
  await publish();
}
```

Bad:

```js
export async function publish() {
  // ...
}

await publish();
```

## Exceptions

- Generated files, such as build output, do not follow these rules.
- `import.meta.main` needs Node.js 24.2 or later. With an older version, put the work in a file that nothing imports.
