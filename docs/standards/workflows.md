---
summary: GitHub Actions workflows have names that say what they do, and no more power than they need.
---

# Workflows

A workflow is named after what it does, so a failed run is clear without opening it. It also runs code with access to the repository, so it gets only the power that it needs.

## Rules

### `action-target-name`

A workflow file **must** have the form `action[-target].yml`, with a verb or the name of the task first.

**Why:** workflows with the same action stay together in a list.

Good:

```text
check-pr-title.yml
test-coverage.yml
publish-npm.yml
```

Bad:

```text
pr-title-check.yml
PR_Title.yaml
```

### `usual-actions`

A file name **must** start with the action of this table that fits. If none fits, choose a clear one, and use it for every workflow of the same kind.

| Action     | What it does                                              | Example                  |
| ---------- | --------------------------------------------------------- | ------------------------ |
| `check`    | Finds problems in code, text or workflows                 | `check-code-quality.yml` |
| `test`     | Runs the tests                                            | `test-coverage.yml`      |
| `validate` | Checks configuration files with the tools that read them  | `validate-configs.yml`   |
| `deploy`   | Puts a version online. The target is the environment      | `deploy-staging.yml`     |
| `publish`  | Sends a package to a registry. The target is the registry | `publish-npm.yml`        |

**Why:** the same kind of workflow has the same name in every project.

Good:

```text
publish-npm.yml
```

Bad:

```text
release-to-npm.yml
```

### `no-generic-name`

A workflow file **must not** have a generic name, or the name of a tool.

**Why:** when `ci.yml` fails, nobody knows what is wrong.

Good:

```text
check-code-quality.yml
```

Bad:

```text
ci.yml
main.yml
eslint.yml
```

### `matching-display-name`

The `name:` of a workflow **must** say the same as its file name, in title case.

**Why:** people find the file from the name that GitHub shows.

Good:

```yaml
# check-pr-title.yml
name: Check PR Title
```

Bad:

```yaml
# check-pr-title.yml
name: Lint stuff
```

### `stable-job-name`

Each job **must** have a short `name:`. When the name of a required check changes, the branch ruleset must change too.

**Why:** the ruleset finds a check by the name of its job. With a wrong name, pull requests wait forever.

Good:

```yaml
jobs:
  check:
    name: PR title
```

Bad:

```yaml
jobs:
  check:
    runs-on: ubuntu-latest
```

### `project-scripts`

When a script of `package.json` does what a step needs, the step **must** call that script, and not repeat its command.

**Why:** the same check runs on a computer and on GitHub, so people can find a problem before they push.

Good:

```yaml
- name: Lint
  run: pnpm lint
```

Bad:

```yaml
- name: Lint
  run: pnpm exec eslint .
```

### `one-step-per-check`

Each check **must** have its own step, with a name.

**Why:** the step that fails says what is wrong, without reading the log.

Good:

```yaml
- name: Lint
  run: pnpm lint
- name: Format
  run: pnpm fmt
```

Bad:

```yaml
- run: pnpm lint && pnpm fmt
```

### `usual-triggers`

A workflow that checks the project **must** run on every pull request, and on each push to `main`. A check of the pull request itself, such as its title, does not run on `main`.

**Why:** a check that runs on every branch runs twice, and one that skips `main` does not show when it breaks.

Good:

```yaml
on:
  pull_request:
  push:
    branches: [main]
```

Bad:

```yaml
on: [push, pull_request]
```

### `no-untrusted-code`

A workflow that starts on `pull_request_target` **must not** download or run the code of the pull request.

**Why:** it can read the secrets of the repository, and anyone can open a pull request.

Good:

```yaml
on: pull_request
```

Bad:

```yaml
on: pull_request_target

jobs:
  test:
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          ref: ${{ github.event.pull_request.head.sha }}
```

### `protected-deploys`

Publishing and deploying **must** have their own workflow, with a GitHub environment that has its own secrets and asks a person for approval.

**Why:** a check can then never reach production, by mistake or on purpose.

Good:

```yaml
jobs:
  publish:
    environment: npm
```

Bad: the workflow that runs the tests also publishes the package.

### `read-only-permissions`

A workflow **must** start with read-only permissions. Only the job that needs more can ask for it.

**Why:** if an attacker controls a step, it cannot change the repository.

Good:

```yaml
permissions:
  contents: read
```

Bad:

```yaml
permissions: write-all
```

### `pinned-actions`

An action **must** be pinned to a full commit SHA, with its version in a comment.

**Why:** a tag can be moved to malicious code. A commit cannot.

Good:

```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

Bad:

```yaml
- uses: actions/checkout@v7
```

### `no-saved-credentials`

`actions/checkout` **must** have `persist-credentials: false`, unless a later step pushes.

**Why:** otherwise every later step can use the token of the repository.

Good:

```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
  with:
    persist-credentials: false
```

Bad:

```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

### `text-through-env`

Text that a person wrote, such as the title of a pull request, **must** reach a command through `env:`.

**Why:** written directly in `run:`, a title can contain a command, and the workflow runs it.

Good:

```yaml
- env:
    PR_TITLE: ${{ github.event.pull_request.title }}
  run: echo "$PR_TITLE"
```

Bad:

```yaml
- run: echo "${{ github.event.pull_request.title }}"
```

### `job-timeout`

Each job **must** have `timeout-minutes`.

**Why:** a blocked job otherwise runs for six hours.

Good:

```yaml
timeout-minutes: 10
```

Bad: a job with no `timeout-minutes`.

### `every-main-run`

A new run **must** cancel the older runs of the same pull request, and **must not** cancel a run on `main`.

**Why:** old runs of a pull request are a waste, but every commit on `main` needs its own result.

Good:

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.event.pull_request.number || github.run_id }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' || github.event_name == 'pull_request_target' }}
```

Bad:

```yaml
concurrency:
  group: ${{ github.ref }}
  cancel-in-progress: true
```
