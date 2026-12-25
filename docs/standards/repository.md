---
summary: Every repository has the same basic files, so that a new person can understand it, set it up and change it safely.
---

# Repository

A new person opens the repository, and asks: what is it, how do I run it, and can I use it? These files give the answers, and keep the files of everyone the same.

## Rules

### `clear-readme`

`README.md` **must** say what the project is and who it is for, and how to install it and run its checks. It can link to other pages for the details.

**Why:** it is the first page that people open, and often the only one.

Good:

```md
# Button

An accessible button for React.

## Set up

1. Install Node.js 26 and pnpm.
2. Run `pnpm install`.
3. Check that everything works with `pnpm test`.
```

Bad:

```md
# button

Run the app.
```

### `readme-contents`

`README.md` in the main folder **must** have a "Contents" section before its other sections, with a link to each of them.

**Why:** people see at once what the page has, and go to the part that they need. The menu of GitHub is easy to miss, and other places, such as npm, do not have it.

Good:

```md
# Button

An accessible button for React.

## Contents

- [Set up](#set-up)
- [License](#license)

## Set up
```

Bad:

```md
# Button

An accessible button for React.

## Set up
```

### `license-file`

A repository **must** have a `LICENSE` file. A private one says who owns the code.

**Why:** without a license, other people have no permission to use the code, even if it is public.

Good:

```text
LICENSE
```

Bad: "MIT" in the README, and no file.

### `contributor-files`

A public repository **must** have `CONTRIBUTING.md` and `SECURITY.md`.

**Why:** people know how to help, and report a security problem in private.

Good:

```text
CONTRIBUTING.md
SECURITY.md
```

Bad: the first vulnerability is reported in a public issue.

### `complete-gitignore`

`.gitignore` **must** list the dependencies, the build output, the caches, the logs and the files with secrets.

**Why:** these files are different on every computer, and some are dangerous to share.

Good:

```gitignore
node_modules/
dist/
coverage/
*.log
.env
.env.*
!.env.example
```

Bad: `.DS_Store` and `debug.log` are in the repository.

### `same-line-endings`

`.gitattributes` **must** make Git save text files with LF line endings, and mark the binary files.

**Why:** Windows and Linux use different line endings, and a diff then shows every line as changed.

Good:

```text
* text=auto eol=lf
*.png binary
```

Bad: a one-word change, in a diff of 800 lines.

### `shared-editor-settings`

`.editorconfig` **must** set the encoding, the indentation and the end of the files.

**Why:** every editor then writes files in the same way.

Good:

```ini
root=true

[*]
charset=utf-8
end_of_line=lf
indent_size=2
indent_style=space
insert_final_newline=true
```

Bad: tabs in one file, and spaces in the next one.

### `pinned-tool-versions`

The repository **must** say the exact version of its language and of its package manager, in the file that their tools read.

**Why:** the project works in the same way on every computer and in CI.

Good:

```text
.nvmrc
.python-version
rust-toolchain.toml
```

Bad: "use a recent version of Node.js".

## Exceptions

A repository without code, such as one with only text, does not need `pinned-tool-versions`.
