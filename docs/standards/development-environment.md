---
summary: A new person can set up a project by following one short guide, and knows at once that everything works.
---

# Development environment

The first hour on a project decides whether a person comes back. They follow one guide, run a few commands, and see the checks pass. The same guide helps the team, and the AI agents, on a new computer.

The files that fix the versions and the format are in [Repository](repository.md).

## Rules

### `single-setup-guide`

A project **must** have one setup guide, in `CONTRIBUTING.md` or in the README. It starts from a computer without the tools, and ends when the checks pass.

**Why:** with two guides, one is soon old, and a new person cannot tell which.

Good:

```md
## Set up

1. Install Node.js, in the version of `.nvmrc`, and pnpm.
2. Run `pnpm install`.
3. Run `pnpm test`. It ends without errors.
```

Bad: the steps are in a chat, and a different version of them is in the README.

### `single-install-command`

One command **must** install the dependencies and the Git hooks.

**Why:** a step that people do by hand is a step that someone forgets.

Good:

```json
{ "prepare": "pnpm run .cmd:lefthook install" }
```

Bad: "After the installation, remember to turn on the hooks."

### `working-fresh-clone`

The checks **must** pass on a fresh clone of the default branch, without files or settings that only some people have.

**Why:** a new person cannot know whether the error is theirs.

Good: CI runs the same commands as the guide, on a clean computer.

Bad: the tests need a file that only the first developer has.

### `listed-scripts`

The guide **must** list the scripts that people run, with what each one does and whether it changes files.

**Why:** people find the right command without reading the code, and know which ones are safe to try.

Good:

```md
| Script     | What it does          | Changes files |
| ---------- | --------------------- | ------------- |
| `lint`     | Checks the code       | No            |
| `lint:fix` | Fixes what it can fix | Yes           |
```

Bad: "See `package.json` for the scripts."

### `free-editor-choice`

A project **must not** need one editor. Settings for an editor can be in the repository, but every check also runs from the terminal.

**Why:** people work best with the tools that they know, and CI and AI agents have no editor.

Good: the repository has `.vscode/settings.json`, and `pnpm lint+fmt:fix` does the same work for everyone else.

Bad: the code has the right format only when people save it in Visual Studio Code.

## Exceptions

The README can have a short version of the guide, as [Repository](repository.md#clear-readme) asks, if it links to the complete one.
