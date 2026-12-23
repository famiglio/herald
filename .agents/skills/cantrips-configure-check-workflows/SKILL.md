---
name: cantrips-configure-check-workflows
description: Adds the check-workflows action of famiglio/cantrips to a repository, so that each pull request runs actionlint and zizmor on its GitHub Actions workflows and composite actions, or changes how it runs. Use when the user asks to lint or check the workflows in CI, to run actionlint or zizmor on each pull request, to add a workflows check, or when the check-workflows action fails. Not for a security audit of the workflows by hand, or for writing another workflow.
license: MIT
compatibility: Needs Git. The workflow runs on GitHub Actions, on a Linux runner with Docker.
metadata:
  author: famiglio
  action: famiglio/cantrips/actions/check-workflows
---

# Add check-workflows to a repository

1. See what the repository has: `ls .github/workflows .github`, and `grep -rln 'actionlint\|zizmor' .github`. If it already runs actionlint or zizmor, ask the user before you replace that job. If the project has `docs/standards/workflows.md`, read it, and `workflows.local.md` next to it if there is one.

2. Find the latest release of cantrips, and its commit:

   ```sh
   git ls-remote --tags https://github.com/famiglio/cantrips 'refs/tags/v*' | sort -t/ -k3 -V | tail -n 1
   ```

   Use the SHA and the tag of that line. Pin to the SHA: zizmor reports an action that is not pinned, this one included. If the command fails, ask the user for the version to pin.

3. Write `.github/workflows/check-workflows.yml`, or add the job to the workflow of the checks if the project has one:

   ```yaml
   name: Check Workflows

   on:
     push:
       branches: [main]
     pull_request:

   permissions:
     contents: read

   jobs:
     workflows:
       name: Workflows
       runs-on: ubuntu-latest
       timeout-minutes: 10
       permissions:
         contents: read

       steps:
         - name: Checkout repository
           uses: actions/checkout@<sha> # <version>
           with:
             persist-credentials: false

         - name: Check workflows
           uses: famiglio/cantrips/actions/check-workflows@<sha> # <tag>
   ```

   Pin `actions/checkout` to a SHA too, with the version that the other workflows use. Keep `runs-on` on Linux: actionlint runs in a Docker container. The action has no inputs and no outputs.

4. If the repository calls its own actions with `uses: $/actions/<name>`, actionlint does not know that syntax yet. Add this to `.github/actionlint.yml`:

   ```yaml
   paths:
     .github/workflows/**/*.yml:
       ignore:
         - 'specifying action "\$/actions/.+" in invalid format because ref is missing'
   ```

5. Run `actionlint` and `zizmor .` on the computer if they are installed, and fix what they find in the workflows: pin each action to a SHA, pass text from the event through `env:`, and add `persist-credentials: false`. Ask the user before you silence a finding in `.github/zizmor.yml` or `.github/actionlint.yml`, and write the reason next to it.

6. The `Workflows` check runs on the next pull request. To make it required, the branch ruleset must name the job `Workflows`. Ask the user before you change the ruleset: it changes what everyone can merge.

7. Tell the user what you added, what the tools found, and what you fixed. Do not commit or push unless the user asks.
