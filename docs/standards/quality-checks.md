---
summary: The same checks run on every computer, before each commit and in CI, so that problems are found early and by everyone in the same way.
---

# Quality checks

Tools can find most mistakes before a person does. These rules are about when the checks run, and what to do when one fails. [package.json](packagejson.md) has the names of the scripts.

## Rules

### `single-check-command`

One command **must** run the lint and format checks together, and change nothing.

**Why:** people can ask "is everything fine?" without knowing each tool.

Good:

```sh
pnpm lint+fmt:check
```

Bad: the README lists five commands to run one after the other.

### `checks-before-commit`

Before you commit, you **must** run the checks and the tests that cover your change, and fix what fails.

**Why:** a problem costs the least while you still remember the change.

Good:

```sh
pnpm lint+fmt:check
pnpm lint:types
pnpm test
```

Bad: push, and wait for GitHub to say what is wrong.

### `read-fixed-files`

After a tool has changed files, you **must** read what it changed.

**Why:** a fixer can change files that you did not touch, or change what the code does.

Good:

```sh
pnpm lint+fmt:fix
git diff
```

Bad:

```sh
pnpm lint+fmt:fix && git commit -am "style: format the files"
```

### `fixed-at-cause`

A failed check **must** be fixed where the problem is. Do not turn off the rule, or the check, only to make it pass.

**Why:** the problem is still there, and now nobody sees it.

Good: the checker finds a missing value, so the code handles it.

Bad:

```js
// eslint.config.js
rules: { 'no-undef': 'off' }
```

### `explained-ignores`

A comment that turns off a rule **must** name the rule, and say why.

**Why:** the next person knows whether it is still needed.

Good:

```js
// eslint-disable-next-line no-await-in-loop -- The server allows one request at a time.
```

Bad:

```js
/* eslint-disable */
```

### `staged-files-hook`

A `pre-commit` hook **must** check only the files of the commit, and not run all the tests.

**Why:** a slow hook is a hook that people skip.

Good:

```yaml
pre-commit:
  jobs:
    - run: pnpm exec eslint --fix {staged_files}
      stage_fixed: true
```

Bad:

```yaml
pre-commit:
  jobs:
    - run: pnpm lint && pnpm test
```

### `single-hook-manager`

A project **must** have only one tool for the Git hooks, such as [Lefthook](https://lefthook.dev/), and install it with the dependencies.

**Why:** two tools overwrite the hooks of each other.

Good:

```json
{ "scripts": { "prepare": "lefthook install" } }
```

Bad: `.husky/` and `lefthook.yml` in the same project.

### `same-checks-in-ci`

CI **must** run the same checks on the whole project, and the tests.

**Why:** hooks can be missing on one computer. CI is the same for everyone.

Good:

```yaml
- name: Lint
  run: pnpm lint
- name: Types
  run: pnpm lint:types
- name: Format
  run: pnpm fmt
- name: Test
  run: pnpm test
```

Bad: the checks run only in the hooks.

## Exceptions

Files that a tool creates, or that come from another project, can be left out of the checks. Say where they come from, next to the line that leaves them out.
