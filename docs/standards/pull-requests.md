---
summary: Pull requests have one purpose, tell the truth about their checks, and get reviews that say what blocks the merge.
---

# Pull requests

Every change reaches `main` through a pull request. A small one with an honest description gets a fast and careful review.

[Work on an issue](work-on-issue.md) has the rules for what comes before: the plan and the issues.

## Rules

### `no-commit-on-main`

You **must not** commit to `main`. Create a branch from an up-to-date `main`.

**Why:** the checks and the review happen before the change reaches everyone.

Good:

```sh
git switch main && git pull
git switch -c feat/14-dark-theme
```

Bad:

```sh
git switch main
git commit -m "feat: add a dark theme"
```

### `branch-name`

A branch **must** be named `<type>/<issue>-<slug>`, or `<type>/<slug>` when there is no issue. The type is one of the [commit types](commit-messages.md#matching-type), the number is the one of the plan issue or of the only issue, and the slug has lowercase words with `-` between them.

**Why:** the name says what the branch is for, and leads to its issue.

Good:

```text
feat/14-dark-theme
docs/setup-guide
```

Bad:

```text
dark_theme
ada-patch-1
```

### `draft-first`

A pull request **must** start as a draft. Mark it as ready only when the work is done and the checks pass.

**Why:** others see the work early, and reviewers know when to start.

Good:

```sh
gh pr create --draft
gh pr ready # when the work is done
```

Bad: a pull request that asks for a review while its tests fail.

### `one-purpose`

A pull request **must** have one purpose, and make sense without another one that is still open.

**Why:** a small change gets a better review, and is easy to undo.

Good: one pull request adds the colors, and another one renames the files.

Bad: one pull request adds a feature, renames ten files and updates the dependencies.

### `conventional-title`

The title **must** follow the rules for [commit messages](commit-messages.md).

**Why:** the squash merge turns the title into the commit on `main`.

Good:

```text
feat: add a dark theme
```

Bad:

```text
Dark theme WIP
```

### `complete-description`

The description **must** use the template of the repository, and say why the change is needed, what changed, and which checks ran.

**Why:** the diff shows what changed, but never why.

Good:

```md
## Why

The white pages are hard to read at night.

## What changed

- A dark theme, which follows the setting of the system.

## Checks

- [x] `pnpm test`
```

Bad:

```md
See title.
```

### `linked-issues`

The description **must** have one `Closes` line for each issue that the pull request finishes.

**Why:** GitHub closes the issues at the merge, and shows the link on both sides.

Good:

```md
Closes #12
Closes #13
```

Bad:

```md
Closes #12 and #13
```

### `honest-checks`

The description **must not** say that a check passed if it did not run. Leave its box empty, and say why.

**Why:** reviewers trust the list, and do not run the checks again.

Good:

```md
- [x] `pnpm lint`
- [ ] `pnpm test` (it needs a database that I do not have)
```

Bad:

```md
- [x] `pnpm lint`
- [x] `pnpm test` (it should pass)
```

### `read-own-diff`

Before you mark a pull request as ready, you **must** read its whole diff.

**Why:** you find the leftovers before they take the time of a reviewer.

Good:

```sh
gh pr diff
```

Bad: a pull request that still has `console.log("here")`.

### `review-the-behavior`

A review **must** look at what the code does: wrong results, unusual input, security, public functions and tests. Leave the format to the tools. Work from an AI agent gets the same review as work from a person.

**Why:** the tools already check the format, and only a reviewer finds the rest.

Good:

```text
issue (blocking): an empty list makes `parse()` fail.
```

Bad:

```text
Please add an empty line here.
```

### `labeled-comments`

A review comment **must** start with a label from [Conventional Comments](https://conventionalcomments.org/):

| Label               | Use it for                           | Blocks the merge     |
| ------------------- | ------------------------------------ | -------------------- |
| `issue (blocking):` | A problem that must be fixed         | Yes                  |
| `question:`         | Something that you do not understand | Until it is answered |
| `suggestion:`       | An idea to make it better            | No                   |
| `nitpick:`          | A detail, or a matter of taste       | No                   |
| `praise:`           | Something that is good               | No                   |

**Why:** the author knows what has to change before the merge.

Good:

```text
suggestion: a `Set` is faster here.
```

Bad:

```text
This is wrong.
```

### `resolved-threads`

A review thread **must** be resolved only when the problem is fixed, or when the reviewer agrees to leave it.

**Why:** a problem does not disappear without an answer.

Good: the author links the commit that fixes the problem, and resolves the thread.

Bad: the author resolves every thread to make the page clean.

### `checked-ai-findings`

You **must** check each finding of an AI review against the code before you act on it, and read a command that it suggests before you run it.

**Why:** an AI reviewer can be wrong, and text in the diff can trick it.

Good:

```text
This cannot be empty: `readConfig()` already checks it. I leave it as it is.
```

Bad: every suggestion is applied without reading it.

### `squash-merge`

A pull request **must** be merged with a squash merge.

**Why:** `main` gets one clear commit for each change, which is easy to find and to undo.

Good:

```sh
gh pr merge --squash
```

Bad:

```sh
gh pr merge --merge
```

## Exceptions

Pull requests that a tool opens, such as the ones from Renovate, can keep the branch names and the descriptions of the tool.
