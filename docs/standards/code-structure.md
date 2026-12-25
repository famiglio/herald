---
summary: JavaScript and TypeScript code lives in small files with one function each, in folders by topic, with comments on the steps, so that people find and follow it.
---

# Code structure

Each file holds one thing, has its name, and stays in the folder of its topic. People then find a function from the list of the files, and read it without scrolling past the others.

These rules are for the source code in JavaScript and TypeScript. The comments at the top of files and functions are in [JavaScript](javascript.md), and the form of the names is in [File names](filenames.md).

## Rules

### `one-function-per-file`

A file **must** define only one function or class. The types and the constants that only it needs stay with it, and types that belong together can share a file.

**Why:** a long file with many functions hides what it holds, and unrelated changes meet in it.

Good:

```text
standards/
├── read-record.ts
└── write-record.ts
```

Bad:

```text
standards.ts    readRecord, writeRecord, and nine other functions
```

### `same-name`

A file **must** have the name of the function, class or type that it defines, in lowercase with `-` between words. The entry point of a folder is `index.ts`, and the folder has the name.

**Why:** who reads a call knows which file to open, and the other way around.

Good:

```text
read-record.ts    export async function readRecord()
```

Bad:

```text
read-record.ts    export async function load()
```

### `folder-by-topic`

Files that work on the same topic **must** be in one folder with its name. A command has a folder, and each of its subcommands has a folder inside it.

**Why:** many small files in one place are as hard to read as one long file.

Good:

```text
commands/
└── add/
    ├── index.ts
    ├── refuse-options.ts
    ├── plugin/
    │   ├── index.ts
    │   └── ask-scope.ts
    └── skills/
        ├── index.ts
        └── ask-skills.ts
```

Bad:

```text
commands/
├── add.ts
├── add-plugin.ts
├── add-plugin-ask-scope.ts
├── add-skills.ts
└── add-skills-ask-skills.ts
```

### `no-barrels`

A file **must not** exist only to export what other files define. An `index.ts` holds the code of the entry point of its folder.

**Why:** a barrel loads every file behind it to use one, makes circular imports easy, and hides where the code is.

Good:

```ts
// commands/add/index.ts
export async function add(names: readonly string[]): Promise<number> {
  // ...
}
```

Bad:

```ts
// commands/add/index.ts
export * from './plugin/index.ts';
export * from './skills/index.ts';
```

### `direct-imports`

An import of code of the same project **must** point to the file that defines it.

**Why:** the reader and the editor get to the code in one step, and only the files that are needed load.

Good:

```ts
import { readRecord } from '../standards/read-record.ts';
```

Bad:

```ts
import { readRecord } from '../standards/index.ts';
```

### `commented-steps`

A function with several steps **must** have a comment before each one, which says what the step is for or why it is there.

**Why:** a good name says what one line does, but not how the lines make the whole. The reader then follows the function without rebuilding it.

Good:

```ts
// Ask first, so that a wrong answer leaves no files.
const request = await readRequest(input);

// Write the files, and record what they were.
await writeFiles(request);
```

Bad:

```ts
// Call readRequest.
const request = await readRequest(input);

await writeFiles(request);
```

## Exceptions

- Tests and configuration files can hold several functions.
- The public entry point of a package, which `exports` in `package.json` names, can export what other files define. The code of the package itself does not import from it.
- Names and places that a framework requires, such as `app/page.tsx`, stay as the framework wants them.
- Generated files do not follow these rules.
