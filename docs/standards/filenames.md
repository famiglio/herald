---
summary: Files and folders have lowercase names with hyphens, so that they work on every system and are easy to guess.
---

# File names

Files and folders have short, lowercase names that say what they hold. The same name then works on Windows, macOS and Linux, in a URL and in a terminal.

## Rules

### `kebab-case`

A name **must** use only lowercase letters without accents, numbers, and `-` between words. A dot can separate the role of a file, as in `parse-config.test.ts`.

**Why:** macOS and Windows usually see `Foo.ts` and `foo.ts` as the same file, and Linux as two. Spaces and accents break scripts and links.

Good:

```text
parse-config.ts
error-handling.md
```

Bad:

```text
parseConfig.ts
Error_Handling.md
perché no.md
```

### `clear-name`

A name **must** say what the file holds.

**Why:** people choose a file from a list, without opening it.

Good:

```text
error-handling.md
```

Bad:

```text
doc2.md
misc.ts
new-file-final.md
```

### `short-yaml-extension`

A YAML file **must** end in `.yml`, unless its tool only reads `.yaml`.

**Why:** with two extensions in use, people and file patterns miss half of the files.

Good:

```text
lefthook.yml
```

Bad:

```text
lefthook.yaml
```

### `standard-uppercase-names`

The well-known files of a repository **must** keep their usual uppercase names: `README.md`, `LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `ARCHITECTURE.md`, `AGENTS.md`, `CLAUDE.md` and `GEMINI.md`.

**Why:** people look for these names, and GitHub and other tools find the files by them.

Good:

```text
CONTRIBUTING.md
```

Bad:

```text
contributing-guide.md
```

### `complete-rename`

A rename **must** use `git mv`, and update every link and import in the same commit.

**Why:** a rename that forgets a link breaks it for the next reader. To change only uppercase and lowercase letters, rename in two steps, because some systems do not see the difference.

Good:

```sh
git mv Foo.ts foo-temporary.ts
git mv foo-temporary.ts foo.ts
```

Bad: renaming a file in one commit, and fixing the links to it "later".

## Exceptions

Names that a tool or a framework requires, such as `SKILL.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `pnpm-workspace.yaml` or `app/[id]/page.tsx`.
