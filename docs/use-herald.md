# Use Herald in your repository

This guide is for people who want `famiglio-herald` to release their packages.
Herald gives your workflow a short-lived token, which opens the version pull
request and creates the tag. You store no secret, and a person still reviews
and merges each release.

**Not open yet:** the app is still private, so accounts other than `famiglio`
cannot install it. You can already ask for access and prepare your repository.
The [plan](https://github.com/famiglio/herald/issues/11) shows the progress.

## Before you start

The example is for a project with one package at the root that uses pnpm, with:

- `packageManager` in `package.json`, with the version of pnpm.
- `.nvmrc`, with the version of Node.js.
- `pnpm-lock.yaml`, in Git.

## Set up

### 1. Ask for access

[Open an issue](https://github.com/famiglio/herald/issues/new) with the name
of your account and the repositories that will use Herald. The issue is
public, so leave out the names of private repositories. Wait until we add your
account: Herald refuses every other one.

### 2. Install the app

Install [famiglio-herald](https://github.com/apps/famiglio-herald). Choose
**Only select repositories**, and select only those that release with Herald.

### 3. Create the `release` environment

In the settings of the repository, open **Environments** and create one with
the name `release`. Under **Deployment branches and tags**, choose **Selected
branches and tags**, and add your default branch, such as `main`. It needs no
secret and no variable.

For a private repository, GitHub offers this limit only on a paid plan. Herald
itself also refuses a run on any other branch.

### 4. Set up Changesets

```sh
pnpm add --save-dev @changesets/cli
pnpm exec changeset init
```

The second command asks four questions. Give your default branch as the base
branch, and choose **Public** if you publish the package publicly on npm. Keep
the other answers as they are. Then add this script to `package.json`:

```json
{
  "scripts": {
    "bump:version": "changeset version"
  }
}
```

### 5. Add the workflow

Save this file as `.github/workflows/release-packages.yml`. If your default
branch is not `main`, change it under `branches`.

```yaml
name: Release Packages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

env:
  HERALD_URL: https://herald-virid.vercel.app

jobs:
  # Opens or updates the version pull request, if there are changesets.
  version:
    name: Version packages
    runs-on: ubuntu-latest
    timeout-minutes: 15
    environment: release
    permissions:
      contents: read
      id-token: write # To prove the identity of the run to Herald.
    concurrency:
      group: ${{ github.workflow }}-version
      cancel-in-progress: false
    steps:
      - name: Checkout repository
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false

      - name: Setup pnpm
        uses: famiglio/cantrips/actions/setup-pnpm@f107a284e7189b16a33252d94cf301b27396639d # v0.6.1
        with:
          cache: false

      - name: Get a token from Herald
        id: herald
        uses: famiglio/cantrips/actions/create-herald-token@f107a284e7189b16a33252d94cf301b27396639d # v0.6.1
        with:
          url: ${{ env.HERALD_URL }}

      - name: Open or update the version pull request
        uses: famiglio/cantrips/actions/open-version-pr@f107a284e7189b16a33252d94cf301b27396639d # v0.6.1
        with:
          token: ${{ steps.herald.outputs.token }}
          title: 'chore(release): version packages'

      # Keep this step last.
      - name: Revoke the token
        if: always() && steps.herald.outputs.token != ''
        env:
          GH_TOKEN: ${{ steps.herald.outputs.token }}
        run: gh api --method DELETE /installation/token

  # Tags the version and creates its release, if no changeset waits.
  release:
    name: Tag and release
    runs-on: ubuntu-latest
    timeout-minutes: 5
    environment: release
    permissions:
      contents: read
      id-token: write # To prove the identity of the run to Herald.
    concurrency:
      group: ${{ github.workflow }}-release
      cancel-in-progress: false
    steps:
      - name: Checkout repository
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false

      - name: Get a token from Herald
        id: herald
        uses: famiglio/cantrips/actions/create-herald-token@f107a284e7189b16a33252d94cf301b27396639d # v0.6.1
        with:
          url: ${{ env.HERALD_URL }}

      - name: Tag the version and create the release
        uses: famiglio/cantrips/actions/create-release@f107a284e7189b16a33252d94cf301b27396639d # v0.6.1
        with:
          token: ${{ steps.herald.outputs.token }}

      # Keep this step last.
      - name: Revoke the token
        if: always() && steps.herald.outputs.token != ''
        env:
          GH_TOKEN: ${{ steps.herald.outputs.token }}
        run: gh api --method DELETE /installation/token
```

Keep the actions pinned to a commit, as here: they handle a token that can
write to your repository.

**Before you merge this file,** look at the version in `package.json`. If it is
not `0.0.0`, has no GitHub release and no changeset waits, the first run tags
and releases it.

## Make a release

1. In a pull request that changes the package, run `pnpm exec changeset`, and
   commit the file that it writes.
2. Merge that pull request. Herald's app, `famiglio-herald[bot]`, opens the
   version pull request.
3. Review the version and the changelog, and merge it. The workflow then
   creates the tag, such as `v1.4.0`, and the GitHub release.

The workflow publishes nothing to npm. The tag can start another workflow that
does, because it does not come from `GITHUB_TOKEN`.

We suggest that you also protect your version tags, with a tag ruleset for
`v*` that blocks updates and deletions. Herald does not need it.

## When Herald refuses

The step "Get a token from Herald" fails with a reason and a trace ID:

| Reason          | What to do                                                         |
| --------------- | ------------------------------------------------------------------ |
| `account`       | Ask for access, as in step 1.                                      |
| `not-installed` | Install the app on this repository, as in step 2.                  |
| `environment`   | Add `environment: release` to the job.                             |
| `branch`        | Run the workflow on the default branch.                            |
| `event`         | Start the workflow with `push`, `schedule` or `workflow_dispatch`. |
| `audience`      | Set `url` to the address of Herald, as in the example.             |
| `rate-limit`    | Wait one minute, then run the job again.                           |

If GitHub gives the job no OIDC token, check that it has `id-token: write`. For
any other reason, run the job again. If it still fails,
[open an issue](https://github.com/famiglio/herald/issues/new) with the trace
ID soon, because the logs do not last long.

## What you trust

### Permissions

| Permission           | Why Herald has it                                                   |
| -------------------- | ------------------------------------------------------------------- |
| Contents: write      | To push the branch of the version pull request, and create the tag. |
| Pull requests: write | To open and update the version pull request.                        |
| Metadata: read       | To read the default branch. GitHub gives it to every app.           |

Each token works on one repository only, and lives at most one hour. Herald
gives it to your workflow and does not use it. While it lives, it can do all
that these permissions allow, which includes a push to a branch or a merge. So
protect your default branch, and review each change to the workflow.

The private key of the app can make a token for every repository where the app
is installed. It stays in Vercel KMS, and the code of Herald never reads it.
[ADR 0001](adr/0001-give-tokens-through-a-service.md) has the reasons and the
risks.

### Logs

For each request, Herald logs the time, a trace ID, the result and the reason
of a refusal. When the identity of the run is proved, it also logs the ID of
the repository and of the run. The error of a failed call to GitHub can have
the name of the repository. Herald never logs a token.

Vercel, which runs the service, keeps these logs for
[one hour](https://vercel.com/docs/logs/runtime#limits) on our plan. We send
them nowhere else.

### Availability

Herald has no guarantee of being online. While it is down, your workflow gets
no token and your releases wait. Run the failed job again later.

## Stop using Herald

1. Remove the steps that use Herald from your workflow.
2. In the settings of your account or organization, open the installed GitHub
   Apps, and choose **Configure** next to `famiglio-herald`. Remove the
   repository from the list, or uninstall the app. Herald can then get no token
   for it.
3. Delete the `release` environment, if nothing else uses it.

## Report a vulnerability

Do not open a public issue. Follow the [security policy](../SECURITY.md).
