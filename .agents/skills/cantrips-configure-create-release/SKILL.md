---
name: cantrips-configure-create-release
description: Adds the create-release action of famiglio/cantrips to a release workflow, so that each push to main tags the version of package.json and creates its GitHub release once no changeset waits, or changes how it does. Use when the user asks to create the Git tag or the GitHub release in CI, to release automatically after the version pull request is merged, to take the release notes from CHANGELOG.md, or when create-release fails or creates nothing. Not for choosing the version, for writing the changelog, or for publishing to npm.
license: MIT
compatibility: Needs Git. The workflow runs on GitHub Actions, with a project that has a version in package.json or that passes one.
metadata:
  author: famiglio
  action: famiglio/cantrips/actions/create-release
---

# Add create-release to a workflow

1. See what the project has: `ls .changeset .github/workflows`, `grep -rn 'gh release\|create-release\|softprops/action-gh-release' .github/workflows`, and the `version` of `package.json`. If a workflow already creates the release, ask the user before you replace it. If the project has `docs/standards/workflows.md` or `releases.md`, read them, and the `.local.md` next to each if there is one.

2. Choose the token with the user:
   - `github.token` is enough when nothing must start after the tag.
   - If the tag must start another workflow, such as a publish to npm, use the token of a GitHub App: a tag created with `github.token` starts no workflow. Only the user can create the App and its secret.

3. Find the latest release of cantrips, and its commit:

   ```sh
   git ls-remote --tags https://github.com/famiglio/cantrips 'refs/tags/v*' | sort -t/ -k3 -V | tail -n 1
   ```

   Use the SHA and the tag of that line: this job gets a token that can write. If the command fails, ask the user for the version to pin.

4. Add the job to the workflow that runs on each push to `main`:

   ```yaml
   release:
     name: Tag and release
     if: github.event_name == 'push'
     runs-on: ubuntu-latest
     timeout-minutes: 5
     permissions:
       contents: write # To create the tag and the release.
     concurrency:
       group: ${{ github.workflow }}-release
       cancel-in-progress: false

     steps:
       - name: Checkout repository
         uses: actions/checkout@<sha> # <version>
         with:
           persist-credentials: false

       - name: Tag the version and create the release
         id: release
         uses: famiglio/cantrips/actions/create-release@<sha> # <tag>
         with:
           token: ${{ github.token }}
   ```

   - Give `contents: write` to this job only, and keep `contents: read` at the top of the workflow.
   - Set `changelog: CHANGELOG.md` to take the notes from the part under `## <version>`. Without it, GitHub writes them.
   - Set `version` only when the root `package.json` has no version, such as in a monorepo.
   - Outputs: `created`, `true` or `false`, and `tag`, such as `v1.4.0`. Start a later step only when it created one: `if: steps.release.outputs.created == 'true'`.
   - With Changesets, put `open-version-pr` in another job of the same workflow, with the `cantrips-configure-open-version-pr` skill if it is installed.

5. Check the workflow with `actionlint`, if it is installed. Then tell the user what changed. Do not commit or push, and never create a tag or a release by hand to test it, unless the user asks.

## When it creates nothing

The action ends without error, and with `created=false`, when `.changeset/` still has changesets, when the version is `0.0.0`, or when the version already has a release. The log says which. Merge the version pull request, or bump the version.

## When it fails

| Message                                        | What to do                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------- |
| `The input 'token' of create-release is empty` | Pass a token. A secret is empty when the job has no `environment` for it. |
| `Resource not accessible by integration`       | Give the job `contents: write`.                                           |
| `create-release needs package.json`            | Put `actions/checkout` before the action, or set `version`.               |
| `The changelog has no notes for <version>`     | Add a `## <version>` part to the changelog, or leave out `changelog`.     |
| `The version to release is not valid`          | Write it without `v`, such as `1.4.0`.                                    |
