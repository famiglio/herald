---
summary: A project has few dependencies, installs exact versions, and reads each update, so that code from strangers does not surprise it.
---

# Dependencies

A dependency is code that someone else writes, and that runs with all our permissions. Each one is work to update, and a risk. These rules are for Node.js projects that use pnpm.

## Rules

### `needed-dependencies`

Before you add a dependency, you **must** check that Node.js, the browser or a package that you already have cannot do the job. Check also who publishes it, and what it brings with it.

**Why:** the safest dependency is the one that you do not have.

Good:

```js
import { parseArgs } from 'node:util';
```

Bad: a new package that reads the arguments of the command line, for one script.

### `no-unused-dependencies`

A project **must not** keep a dependency that nothing uses.

**Why:** it still has to be installed, updated and checked.

Good:

```sh
pnpm remove left-pad
```

Bad: a package stays in `package.json` a year after its last import.

### `committed-lock-file`

The lock file **must** be in Git, and change in the same commit as `package.json`.

**Why:** everyone gets exactly the same versions.

Good:

```sh
git add package.json pnpm-lock.yaml
```

Bad:

```gitignore
pnpm-lock.yaml
```

### `frozen-ci-install`

CI **must** install with the lock file as it is.

**Why:** CI tests the versions that people use, and fails if the lock file is old.

Good:

```yaml
- run: pnpm install --frozen-lockfile
```

Bad:

```yaml
- run: pnpm install --no-frozen-lockfile
```

### `approved-install-scripts`

A package **must not** run install scripts until a person has approved it in `allowBuilds`, with the reason.

**Why:** these scripts run on every computer and in CI, and attackers use them.

Good:

```yaml
allowBuilds:
  lefthook: true # It installs the Git hooks.
```

Bad: a package is approved only because the installation printed a warning.

### `release-delay`

A project **must** wait at least one day before it installs a new version. The tool that proposes updates must wait longer than pnpm.

**Why:** most harmful versions are found and removed within a few hours.

Good:

```yaml
# pnpm-workspace.yaml, in minutes
minimumReleaseAge: 1440
```

Bad:

```yaml
minimumReleaseAge: 0
```

### `read-update-diff`

Before you merge an update, you **must** read the release notes and the diff of the lock file, and look for packages that you do not expect.

**Why:** passed tests do not show a new package that steals tokens.

Good: an update of a date library adds a package that opens network connections, so you stop and ask.

Bad: the checks are green, so you merge.

### `separate-major-updates`

A major update **must** have its own pull request, and a person must merge it after reading how to migrate.

**Why:** a major version breaks something by definition, and alone it is easy to undo.

Good:

```text
build: update eslint to v11
```

Bad: Renovate merges a major update by itself, together with ten others.

### `fast-security-fixes`

A fix for a high or critical vulnerability that affects the project **must** be merged as soon as it is checked, without waiting for the other updates.

**Why:** attackers read the same announcement.

Good: the fix gets its own pull request on the same day.

Bad: the fix waits for the group of updates of next Monday.

### `known-vulnerabilities`

A tool **must** look for known vulnerabilities in the dependencies, such as `pnpm audit` in CI, or the Dependabot alerts of GitHub.

**Why:** a version that was safe yesterday can have a known problem today.

Good:

```sh
pnpm audit --audit-level=high
```

Bad: someone runs an audit by hand, once a year.

### `explained-exceptions`

When you hold back a version, or let one in before the delay, you **must** write why, and when the exception can go.

**Why:** without a reason, nobody dares to remove it.

Good:

```yaml
minimumReleaseAgeExclude:
  - 'some-package@2.1.4' # Security fix. Remove after 2026-02-01.
```

Bad:

```yaml
minimumReleaseAgeExclude:
  - 'some-package@2.1.4'
```

## Exceptions

The packages that the same team publishes can skip `release-delay`, with a reason as `explained-exceptions` asks.
