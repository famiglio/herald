---
summary: A commit holds one change, chosen and read before it is saved, so that the history is safe and easy to follow.
---

# Git commits

A good commit can be understood, reviewed and undone on its own. This page is about what goes into a commit. [Commit messages](commit-messages.md) is about its text, and [Pull requests](pull-requests.md) about how it reaches `main`.

## Rules

### `one-change-per-commit`

A commit **must** hold one logical change.

**Why:** you can undo it without losing other work.

Good:

```text
feat: add a dark theme
refactor: rename the color variables
```

Bad:

```text
feat: add a dark theme, rename the variables and fix the menu
```

### `named-files`

You **must** choose the files of a commit by name, or part by part with `git add -p`.

**Why:** files of other work, or with secrets, do not get in by mistake.

Good:

```sh
git status --short
git add src/theme.ts src/theme.test.ts
```

Bad:

```sh
git add .
```

### `read-staged-diff`

Before you commit, you **must** read what you are about to save.

**Why:** tools can change files that you did not touch, and it is easy to forget a test line.

Good:

```sh
git diff --cached
```

Bad: commit first, and find the `console.log` in the review.

### `no-generated-files`

You **must not** commit what a tool can create again, such as `dist/`, `coverage/` or `node_modules/`.

**Why:** it makes every diff bigger, and is different from the code as soon as someone forgets to update it.

Good:

```gitignore
coverage/
dist/
node_modules/
```

Bad:

```sh
git add dist/app.js
```

### `no-skipped-hooks`

You **must not** skip the Git hooks, with `--no-verify` or in any other way, without the approval of a maintainer. Fix what they report.

**Why:** the same check fails later on GitHub, where it takes the time of everyone.

Good: the hook finds a lint error, so you fix it and commit again.

Bad:

```sh
git commit --no-verify -m "fix: stop the menu from closing"
```

### `no-rewritten-history`

You **must not** change or remove commits that are on `main`, or on a branch that other people use. Undo them with a new commit.

**Why:** the copies of other people no longer match, and they can lose work.

Good:

```sh
git revert 1a2b3c4
```

Bad:

```sh
git reset --hard HEAD~1
git push --force
```

## Exceptions

- `pnpm-lock.yaml`, `uv.lock`, `Cargo.lock`, `go.mod`, `go.sum` and other lock or module files are updated by tools, but they must be in Git: see [Dependencies](dependencies.md#committed-lock-file) and [Go](go.md#tidy-modules).
- On a branch that only you use, you can change the history before the review.
