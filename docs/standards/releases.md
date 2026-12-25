---
summary: A version number says what changes for the users, and every release is approved by a person and published from CI.
---

# Releases

People who use our packages must know whether they can update without risk, and that what they install is what we wrote. These rules are for every package that we publish. Versions follow [Semantic Versioning](https://semver.org/).

## Rules

### `matching-version`

The version number **must** match the change:

| Change                        | From `1.4.2` | From `0.4.2` |
| ----------------------------- | ------------ | ------------ |
| It breaks something for users | `2.0.0`      | `0.5.0`      |
| A new feature                 | `1.5.0`      | `0.5.0`      |
| A bug fix                     | `1.4.3`      | `0.4.3`      |

**Why:** people and tools decide from the number whether an update is safe.

Good: an option is removed, and `1.4.2` becomes `2.0.0`.

Bad: an option is removed, and `1.4.2` becomes `1.4.3`.

### `known-breaking-changes`

You **must** treat these as breaking changes: removing or renaming an option, a command or an export, changing an output that tools read, and asking for a newer version of Node.js.

**Why:** each of them stops something that worked before the update.

Good:

```text
feat!: ask for Node.js 26
```

Bad:

```text
chore: update engines.node
```

### `tool-written-versions`

A tool **must** change the version and the changelog, in a pull request. Use Changesets or commitizen.

**Why:** the number, the changelog and the tag always match.

Good:

```sh
pnpm exec changeset version
```

Bad: someone changes the version in `package.json` by hand, and forgets the changelog.

### `changesets-folder`

With Changesets, the changesets **must** be in `.changeset/` at the root of the repository.

**Why:** Changesets and the tools that start a release, such as `rites release`, look for them only there.

Good:

```text
.changeset/dark-theme.md
```

Bad:

```text
docs/changes/dark-theme.md
```

### `release-workflow-name`

With Changesets, the release workflow **must** be `.github/workflows/release-packages.yml`, on `main`.

**Why:** people and tools find the workflow of any project without asking for its name, and `rites release` needs no options.

Good:

```text
.github/workflows/release-packages.yml
```

Bad:

```text
.github/workflows/release.yml
```

### `manual-release-start`

With Changesets, the release workflow **must** have the `workflow_dispatch` trigger, with a default for each required input.

**Why:** a person, or a tool such as `rites release --start`, can start a release that cannot wait for the schedule, without knowing the inputs.

Good:

```yaml
on:
  schedule:
    - cron: '0 4 * * 3'
  workflow_dispatch:
```

Bad:

```yaml
on:
  schedule:
    - cron: '0 4 * * 3'
```

### `version-pull-request`

With Changesets, the release workflow **must** write the version and the changelog in a pull request from the `changeset-release/main` branch to `main`, as `changesets/action` does.

**Why:** people and tools find the version pull request from the name of its branch, and only one can be open at a time.

Good:

```text
changeset-release/main → main
```

Bad:

```text
release/1.5.0 → main
```

### `release-on-merge`

With Changesets, the merge of the version pull request **must** make the release, and a person **must** merge it.

**Why:** the merge is the moment that a person agrees to the version and the changelog, so nothing is released before it, and nothing waits after it.

Good: a person merges the version pull request, and the workflow then tags the version and creates the release.

Bad: the workflow tags the version and creates the release when it opens the version pull request.

### `changelog-for-users`

The changelog **must** say what changes for the users, and what they have to do. The newest version comes first, with its date.

**Why:** users do not know our code, and do not read our commits.

Good:

```md
## 2.0.0 - 2026-03-14

### Removed

- The `--legacy` option. Use `--format=v1` instead.
```

Bad:

```md
## 2.0.0

- fix tests
- wip
```

### `approved-release`

A person **must** approve each release, before it is published.

**Why:** a published version cannot be taken back.

Good: the workflow waits for an approval in the `npm` environment of GitHub.

Bad: an agent creates the tag and publishes, because the tests passed.

### `matching-tag`

Each release **must** have a Git tag on its commit on `main`: `v<version>` for a single-package repository, or `<package>@<version>` in a monorepo where packages have their own versions.

**Why:** everyone can find the code of the version that they use.

Good:

```text
v1.4.0
@famiglio/button@1.4.0
```

Bad:

```text
release-march
```

### `no-moved-tags`

You **must not** move or delete the tag of a published version. Publish a new version instead.

**Why:** the same name would mean two different things.

Good: the release `v1.4.0` has a bug, so `v1.4.1` fixes it.

Bad:

```sh
git tag --force v1.4.0
git push --force origin v1.4.0
```

### `read-package-contents`

Before you publish, you **must** read the list of files in the package.

**Why:** secrets, tests and private notes end up in packages by mistake.

Good:

```sh
npm pack --dry-run
```

Bad: the package also has `.env` and `coverage/`, and nobody looked.

### `publish-from-ci`

CI **must** publish the package, with trusted publishing and provenance, and without a stored token.

**Why:** users can check where the package comes from, and there is no token to steal.

Good:

```yaml
permissions:
  contents: read
  id-token: write
```

Bad: someone runs `npm publish` on their computer, with a token from their home folder.

### `separate-prereleases`

A version that is not final **must** have its own tag on the registry, and never `latest`.

**Why:** people who run `npm install` do not expect a version that is not finished.

Good:

```sh
npm publish --tag next # 1.5.0-beta.1
```

Bad:

```sh
npm publish --tag latest # 1.5.0-beta.1
```

## Exceptions

- A project that publishes nothing does not need versions or a changelog.
- Some registries accept trusted publishing only after the first version exists. A person can then publish the first version by hand.
