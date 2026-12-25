---
name: cantrips-configure-open-version-pr
description: Adds the open-version-pr action of famiglio/cantrips to a release workflow, so that each push to main opens or updates the version pull request of Changesets with the token of a GitHub App, or changes how it does. Use when the user asks to automate the version pull request, to open the Changesets release PR in CI, to replace changesets/action, or because the checks of the version pull request never start, or when open-version-pr fails. Not for writing a changeset, for creating the tag and the release, or for publishing to npm.
license: MIT
compatibility: Needs Git. The workflow runs on GitHub Actions, with a project that uses pnpm and Changesets, and a GitHub App.
metadata:
  author: famiglio
  action: famiglio/cantrips/actions/open-version-pr
---

# Add open-version-pr to a workflow

1. See what the project has: `ls .changeset .github/workflows`, `grep -rn 'changesets/action\|open-version-pr' .github/workflows`, and the scripts of `package.json`. If the project has `docs/standards/workflows.md` or `releases.md`, read them, and the `.local.md` next to each if there is one.

2. Check what the action needs, and tell the user what is missing:
   - `.changeset/config.json`. Without it, stop, and ask if the project should use Changesets.
   - A script that bumps the versions, writes the changelogs and removes the changesets. The default is `pnpm bump:version`. If the project has another one, such as `pnpm changeset version`, set `version-script` to it.
   - A GitHub App installed on the repository, with write access to the contents and the pull requests, and an `environment`, such as `release`, with its client ID in a variable and its private key in a secret. Only the user can create them: give them the steps, and never ask for the key or write it in a file. A pull request opened with `github.token` would start no workflow, so its required checks would wait forever.

3. Find the latest release of cantrips, and its commit:

   ```sh
   git ls-remote --tags https://github.com/famiglio/cantrips 'refs/tags/v*' | sort -t/ -k3 -V | tail -n 1
   ```

   Use the SHA and the tag of that line for every cantrips action: this job has a private key. If the command fails, ask the user for the version to pin.

4. Add the job to the release workflow, which runs on each push to `main`:

   ```yaml
   version:
     name: Version packages
     runs-on: ubuntu-latest
     timeout-minutes: 15
     environment: release
     concurrency:
       group: ${{ github.workflow }}-version
       cancel-in-progress: false

     steps:
       - name: Checkout repository
         uses: actions/checkout@<sha> # <version>
         with:
           persist-credentials: false

       - name: Setup pnpm
         uses: famiglio/cantrips/actions/setup-pnpm@<sha> # <tag>
         with:
           cache: false

       - name: Open or update the version pull request
         uses: famiglio/cantrips/actions/open-version-pr@<sha> # <tag>
         with:
           client-id: ${{ vars.RELEASE_APP_CLIENT_ID }}
           private-key: ${{ secrets.RELEASE_APP_PRIVATE_KEY }}
           title: 'chore(release): version packages'
   ```

   - Use the names of the variable, the secret and the environment that the user chose.
   - The `title` is also the message of the commit, so it must pass the commit checks of the project, such as Commitlint.
   - The job needs no `permissions`: the token of the App writes.
   - With Herald, the repository needs no private key: get the token with `create-herald-token`, with the `cantrips-configure-create-herald-token` skill if it is installed, and pass `token:` instead of `client-id` and `private-key`.
   - Outputs: `has-changesets`, `true` or `false`, and `number`, the number of the pull request.
   - The action creates no tag and no release. For that, add `create-release` in another job, with the `cantrips-configure-create-release` skill if it is installed.

5. Check the workflow with `actionlint`, if it is installed. Then tell the user what changed, and what they must still create on GitHub. Do not commit or push unless the user asks.

## When it fails

| Message                                  | What to do                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------- |
| `The input 'client-id' ... is empty`     | The variable is missing, or the job has no `environment` that holds it.               |
| `The input 'private-key' ... is empty`   | The secret is missing, or the job has no `environment` that holds it.                 |
| `Not Found` or `Resource not accessible` | The App is not installed on the repository, or lacks write access to contents or PRs. |
| `Command "bump:version" not found`       | Set `version-script` to the command of the project.                                   |
