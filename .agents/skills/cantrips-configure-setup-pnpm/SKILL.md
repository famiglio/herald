---
name: cantrips-configure-setup-pnpm
description: Adds the setup-pnpm action of famiglio/cantrips to a GitHub Actions workflow, so that a job installs pnpm and Node.js in the versions of the project and then its dependencies, or changes how a workflow uses it. Use when the user asks to set up pnpm or Node.js in CI or in a workflow, to install the dependencies in a job, to replace pnpm/action-setup and actions/setup-node with one step, to turn the pnpm cache off, or when setup-pnpm fails. Not for changing the pnpm or Node.js version of the project.
license: MIT
compatibility: Needs Git. The workflow runs on GitHub Actions, with a project that uses pnpm.
metadata:
  author: famiglio
  action: famiglio/cantrips/actions/setup-pnpm
---

# Add setup-pnpm to a workflow

1. Find the jobs to change: `ls .github/workflows`, then `grep -n 'pnpm/action-setup\|actions/setup-node\|pnpm install\|setup-pnpm' .github/workflows/*`. If the project has `docs/standards/workflows.md`, read it, and `workflows.local.md` next to it if there is one.

2. Check the files that the action reads, in the root of the repository:
   - `package.json` with `packageManager`, such as `"packageManager": "pnpm@10.12.1"`.
   - `.nvmrc` with the Node.js version.
   - `pnpm-lock.yaml`, in step with `package.json`. The action runs `pnpm install --frozen-lockfile`, which fails otherwise.

   If one is missing, tell the user, and ask before you add it. If the project is in a subfolder of the repository, stop: the action reads only the root.

3. Find the latest release of cantrips, and its commit:

   ```sh
   git ls-remote --tags https://github.com/famiglio/cantrips 'refs/tags/v*' | sort -t/ -k3 -V | tail -n 1
   ```

   Use the SHA and the tag of that line: `famiglio/cantrips/actions/setup-pnpm@<sha> # <tag>`. Never use `@main` in a job that has secrets. If the command fails, ask the user for the version to pin.

4. In each job, after the checkout, put the action in the place of the steps of pnpm, Node.js and `pnpm install`:

   ```yaml
   - name: Checkout repository
     uses: actions/checkout@<sha> # <version>
     with:
       persist-credentials: false

   - name: Setup pnpm
     uses: famiglio/cantrips/actions/setup-pnpm@<sha> # <tag>
   ```

   - Set `cache: false` in a job that has secrets, uses an `environment`, or publishes. It then uses no file that another workflow has saved.
   - Set `install: false` when the job needs pnpm and Node.js, but not the dependencies.
   - Each input is the text `true` or `false`. The action fails on another value.
   - Remove the `node-version`, `version` and `cache` settings of the old steps: the versions now come from the files of step 2.

5. Check the workflow with `actionlint`, if it is installed. Then tell the user what changed, and that the action runs on the next push or pull request. Do not commit or push unless the user asks.

## When it fails

| Message                                        | What to do                                                                                          |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `The input '<name>' ... must be true or false` | Correct the value of the input.                                                                     |
| `needs <file> in the root of the repository`   | Put `actions/checkout` before the action, or add the file.                                          |
| `ERR_PNPM_OUTDATED_LOCKFILE`                   | Run `pnpm install` on the computer, and commit `pnpm-lock.yaml`. Do not remove `--frozen-lockfile`. |
| No `packageManager` field                      | Add it, with the pnpm version that the project uses. Ask the user which one.                        |
