---
summary: The scripts of package.json share one naming pattern, so that anyone can guess a command and know whether it changes files.
---

# package.json

The `scripts` of every `package.json` follow the same pattern. Someone who knows one project can guess the commands of the others, and the name says whether a script changes files.

## Rules

### `action-modifier-target`

A script name **must** have the form `action[:modifier][:target]`, in lowercase, with `:` between the parts and `-` between the words of one part.

| Part     | What it says                                           | Examples                         |
| -------- | ------------------------------------------------------ | -------------------------------- |
| Action   | What the script does                                   | `lint`, `fmt`, `sync`            |
| Modifier | Whether it checks or fixes                             | `check`, `fix`                   |
| Target   | Which files or things it covers. It can have two parts | `js`, `types`, `config:lefthook` |

**Why:** with one order, people can guess a name instead of looking for it.

Good:

```json
{
  "lint": "pnpm run .cmd:eslint .",
  "lint:fix": "pnpm run .cmd:eslint --fix .",
  "lint:fix:js": "pnpm run .cmd:eslint --fix \"**/*.js\""
}
```

Bad:

```json
{
  "lint:js:fix": "pnpm run .cmd:eslint --fix \"**/*.js\"",
  "lintMarkdown": "pnpm run .cmd:eslint \"**/*.md\""
}
```

### `usual-actions`

A script **must** use the action of this table that fits. If none fits, use the common name for the task, such as `build` or `dev`.

| Action     | What it does                                                                                |
| ---------- | ------------------------------------------------------------------------------------------- |
| `lint`     | Analyzes files, or commit messages, and reports problems                                    |
| `fmt`      | Checks the format of the files                                                              |
| `test`     | Runs the tests                                                                              |
| `validate` | Checks a configuration file with the tool that reads it                                     |
| `sync`     | Checks that pinned versions or derived files match their source, or updates them with `fix` |
| `commit`   | Helps to write a commit                                                                     |
| `note`     | Writes a note about a change, such as a changeset                                           |
| `bump`     | Raises the version and writes the changelog                                                 |

**Why:** the same task has the same name in every project.

Good:

```json
{ "fmt": "pnpm run .cmd:prettier . --check" }
```

Bad:

```json
{ "prettify": "pnpm run .cmd:prettier . --check" }
```

### `hidden-scripts`

A script that only other scripts call **must** start with a dot, in one of these forms:

| Form                    | What it runs                                       | Example                     |
| ----------------------- | -------------------------------------------------- | --------------------------- |
| `.cmd:<tool>`           | A tool, with the flags that every use of it shares | `.cmd:eslint`               |
| `.script:<script-name>` | A file in `scripts/`, named after the file         | `.script:sync-node-version` |

**Why:** pnpm hides these scripts from the list and refuses to run them directly, so people see only the scripts that are for them.

Good:

```json
{
  ".cmd:eslint": "pnpm exec eslint --no-warn-ignored",
  ".script:sync-node-version": "node scripts/sync-node-version.ts --lts"
}
```

Bad:

```json
{
  "eslint-base": "pnpm exec eslint --no-warn-ignored",
  "run-sync-node-version": "node scripts/sync-node-version.ts --lts"
}
```

### `central-commands`

A public script **must** call the hidden script of its tool or file, and add only its own arguments. It **must not** repeat the command or the shared flags.

**Why:** each command is written once. To change a flag, the tool or the path of a file, you edit one line, and no script is forgotten.

Good:

```json
{
  ".cmd:eslint": "pnpm exec eslint --no-warn-ignored",
  ".script:sync-node-version": "node scripts/sync-node-version.ts --lts",
  "lint": "pnpm run .cmd:eslint .",
  "lint:fix": "pnpm run .cmd:eslint --fix .",
  "sync:version:node": "pnpm run .script:sync-node-version",
  "sync:fix:version:node": "pnpm run .script:sync-node-version --fix"
}
```

Bad, because the two scripts already have different flags:

```json
{
  "lint": "eslint --no-warn-ignored .",
  "lint:fix": "eslint --fix ."
}
```

### `check-by-default`

A `lint`, `fmt`, `validate` or `sync` script without a modifier **must not** change files, and must fail when it finds a problem.

**Why:** people and CI can run it without risk.

Good:

```json
{ "fmt": "pnpm run .cmd:prettier . --check" }
```

Bad:

```json
{ "fmt": "pnpm run .cmd:prettier . --write" }
```

### `marked-changes`

A script that changes files **must** have the `fix` modifier, whether it repairs them or moves them to newer versions.

**Why:** the name warns people before their files change.

Good:

```json
{
  "fmt:fix": "pnpm run .cmd:prettier . --write",
  "sync:fix:version:node": "pnpm run .script:sync-node-version --fix"
}
```

Bad:

```json
{
  "clean-code": "pnpm run .cmd:prettier . --write",
  "sync:version:node": "pnpm run .script:sync-node-version --fix"
}
```

### `joined-actions`

A script that runs several actions **must** join their names with `+`, in the order in which they run, and end with `check` or `fix`.

**Why:** the name shows everything that runs.

Good:

```json
{ "lint+fmt:fix": "pnpm run lint:fix && pnpm run fmt:fix" }
```

Bad:

```json
{ "all": "pnpm run lint:fix && pnpm run fmt:fix" }
```

### `complete-lint`

`lint` **must** cover every file that the `lint:<target>` scripts cover. Only two scripts stay out of it: `lint:types`, which checks the types, and `lint:commit`, which reads commits.

**Why:** one command tells whether the files are clean, and no file is forgotten.

Good:

```json
{
  "lint": "pnpm run .cmd:eslint .",
  "lint:md": "pnpm run .cmd:eslint \"**/*.md\""
}
```

Bad, because `lint` forgets the Markdown files:

```json
{
  "lint": "pnpm run .cmd:eslint \"**/*.js\"",
  "lint:md": "pnpm run .cmd:eslint \"**/*.md\""
}
```

### `group-scripts`

A script that runs a whole group **must** name the shared target, in the plural or singular, and find the scripts of the group by their name.

**Why:** a new script joins the group by itself, and nobody has to remember to add it.

Good:

```json
{
  "validate:config:lefthook": "pnpm run .cmd:lefthook validate",
  "validate:configs": "pnpm run \"/^validate:config:/\"",
  "sync:version:node": "pnpm run .script:sync-node-version",
  "sync:version": "pnpm run \"/^sync:version:/\""
}
```

Bad:

```json
{
  "validate:config:lefthook": "pnpm run .cmd:lefthook validate",
  "validate:all": "pnpm run validate:config:lefthook"
}
```

### `quoted-patterns`

A file pattern **must** be in double quotes.

**Why:** without them the shell expands the pattern, and it can miss the files in deeper folders. Single quotes do not work on Windows.

Good:

```json
{ "lint:md": "pnpm run .cmd:eslint \"**/*.md\"" }
```

Bad:

```json
{ "lint:md": "pnpm run .cmd:eslint **/*.md" }
```

### `target-not-tool`

A target **must** name what the script checks, not the tool that it uses. A tool can be the target only when the script checks the configuration of that tool.

**Why:** the name stays right when the tool changes.

Good:

```json
{
  "lint:types": "pnpm run .cmd:tsc",
  "validate:config:lefthook": "pnpm run .cmd:lefthook validate"
}
```

Bad:

```json
{ "lint:tsc": "pnpm run .cmd:tsc" }
```

### `no-command-names`

A script **must not** have the name of a package manager command, such as `install`, `publish` or `version`.

**Why:** the package manager may run it at the wrong time, or run its own command instead.

Good:

```json
{ "sync:version:node": "pnpm run .script:sync-node-version" }
```

Bad:

```json
{ "version": "pnpm run .script:sync-node-version" }
```

### `sorted-by-tool`

A formatter **must** sort `package.json`, such as Prettier with `prettier-plugin-packagejson`.

**Why:** nobody spends time on the order, and two changes rarely touch the same line.

Good: the formatter sorts the file on every commit.

Bad: people sort the scripts by hand, each in their own way.

## Exceptions

- Scripts that the package manager runs by itself, such as `prepare`, keep the name that it requires.
- Actions whose name already says that they write or change files, such as `note`, `bump`, `build` or `clean`, do not need `marked-changes`: they have no check-only mode, so the `fix` modifier adds nothing.
