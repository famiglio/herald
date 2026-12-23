---
name: cantrips-configure-install-coderabbit-cli
description: Adds the install-coderabbit-cli action of famiglio/cantrips to a GitHub Actions workflow, so that a job installs a pinned and verified CodeRabbit CLI, or changes the version that it installs. Use when the user asks to install or use the CodeRabbit CLI in CI or in a workflow, to run coderabbit in a job, to check .coderabbit.yaml on each pull request, or when install-coderabbit-cli fails. Not for setting up the CodeRabbit configuration, or for installing the CLI on a computer.
license: MIT
compatibility: Needs Git. The workflow runs on GitHub Actions, on a Linux x86_64 runner.
metadata:
  author: famiglio
  action: famiglio/cantrips/actions/install-coderabbit-cli
---

# Add install-coderabbit-cli to a workflow

1. Find the jobs that need the CLI: `grep -rn 'coderabbit' .github/workflows`. If a job installs it with `curl | sh` or another script, ask the user before you replace that step. If the project has `docs/standards/workflows.md`, read it, and `workflows.local.md` next to it if there is one.

2. Find the latest release of cantrips, and its commit:

   ```sh
   git ls-remote --tags https://github.com/famiglio/cantrips 'refs/tags/v*' | sort -t/ -k3 -V | tail -n 1
   ```

   Use the SHA and the tag of that line. If the command fails, ask the user for the version to pin.

3. Add the action before the first step that runs `coderabbit`:

   ```yaml
   - name: Install CodeRabbit CLI
     id: coderabbit
     uses: famiglio/cantrips/actions/install-coderabbit-cli@<sha> # <tag>

   - name: Check the CodeRabbit configuration
     run: coderabbit --version
   ```

   - The action adds the folder of `coderabbit` to the `PATH`. Its outputs are `path`, the whole path of the binary, and `version`.
   - Leave out `version` to get the version that this tag of cantrips pins. Set it, such as `version: 1.20261221.1`, only when the project needs another one. The action refuses a version that is not `<number>.<number>.<number>`.
   - Set `install-dir` only when `$HOME/.local/bin` does not fit.
   - The job must run on Linux x86_64, such as `ubuntu-latest`. The action fails with a message on another platform, ARM included.
   - If a later step needs a key of CodeRabbit, pass it from a secret in `env:`, and never write it in `run:`.

4. If the project runs `rites validate config coderabbit` or `rites validate configs`, put the action before that step: the command needs the CLI.

5. Check the workflow with `actionlint`, if it is installed. Then tell the user what changed. Do not commit or push unless the user asks.

## When it fails

| Message                                            | What to do                                                                                    |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `supports Linux x86_64 only`                       | Move the job to `ubuntu-latest`.                                                              |
| `Invalid CodeRabbit CLI version`                   | Write the version without `v`, such as `1.20261221.1`.                                        |
| `Verification failure`, or `FAILED` for a checksum | Do not skip the check. Run the job again once; if it fails again, tell the user, and stop.    |
| `curl: (22)` with 404                              | That version does not exist. Leave out `version`, or choose one that CodeRabbit has released. |
