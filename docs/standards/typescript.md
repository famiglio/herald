---
summary: TypeScript files have strict types and only syntax that Node.js can remove, so that they run without a build and the checker finds mistakes.
---

# TypeScript

These rules are for every TypeScript file that people write, tests included. Node.js can then run the files without a build, and the type checker finds mistakes before anyone runs the code.

TypeScript files follow the rules of [JavaScript](javascript.md) too, which are about comments and modules.

## Rules

### `strict-settings`

`tsconfig.json` **must** turn on `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `erasableSyntaxOnly` and `verbatimModuleSyntax`, in the file or through a preset.

**Why:** the checker then finds the missing values, and enforces most of these rules.

Good:

```json
{
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  }
}
```

Bad:

```json
{ "compilerOptions": { "strict": false } }
```

### `documented-types`

Each interface and type that has a name **must** have a JSDoc comment that starts with a sentence about what it is.

**Why:** a name such as `Options` does not say enough, and editors show the comment wherever the type is used.

Good:

```ts
/**
 * The result of reading a configuration file.
 */
export type ReadResult = { kind: 'found'; text: string } | { kind: 'missing' };
```

Bad:

```ts
export type ReadResult = { kind: 'found'; text: string } | { kind: 'missing' };
```

### `no-repeated-types`

A JSDoc comment **must not** repeat the types.

**Why:** the code already has them, and two copies can disagree.

Good:

```ts
/**
 * @param port - The first port to try.
 */
```

Bad:

```ts
/**
 * @param {number} port - The first port to try.
 */
```

### `removable-types`

TypeScript code **must** use only syntax that disappears with the types. `enum`, `namespace` with code, and parameter properties are not allowed.

**Why:** Node.js removes the types and runs the rest. It cannot run syntax that has to be translated.

Good:

```ts
const levels = { high: 2, low: 1 } as const;
```

Bad:

```ts
enum Level {
  Low = 1,
  High = 2,
}
```

### `explicit-export-types`

An exported function **must** have a return type.

**Why:** a change inside the function cannot change what other files receive without an error.

Good:

```ts
export function countFiles(folder: string): number {
  // ...
}
```

Bad:

```ts
export function countFiles(folder: string) {
  // ...
}
```

### `type-imports`

The import of a type **must** use `import type`, or `type` before its name.

**Why:** Node.js removes the import with the types. Otherwise it looks for a value that does not exist.

Good:

```ts
import type { Settings } from './settings.ts';
```

Bad:

```ts
import { Settings } from './settings.ts';
```

### `no-any`

TypeScript code **must not** use `any`. Use `unknown`, and check the value before you use it.

**Why:** `any` turns off the type checker for everything that the value touches.

Good:

```ts
function readName(value: unknown): string {
  return typeof value === 'string' ? value : '';
}
```

Bad:

```ts
function readName(value: any): string {
  return value.name;
}
```

### `explained-assertions`

A type assertion with `as` or `!`, and a `@ts-expect-error`, **must** have a comment that says why it is safe. Check the value instead when you can. `as const` needs no comment.

**Why:** they turn off the checker, so the reader has to know why it is wrong.

Good:

```ts
// The test above creates this file.
const first = files[0]!;
```

Bad:

```ts
const first = files[0]!;
```

### `no-explicit-undefined`

An optional property **must not** be set to `undefined`. Leave it out.

**Why:** some code asks whether the property exists, and then finds it without a value.

Good:

```ts
const options: { timeout?: number } = {};
```

Bad:

```ts
const options: { timeout?: number } = { timeout: undefined };
```

## Exceptions

- Generated files, such as build output, do not follow these rules.
