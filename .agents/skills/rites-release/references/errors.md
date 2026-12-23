# Errors of rites release

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                       | What to do                                                                                                                                                                                            |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Nothing to release`                          | Tell the user, and stop. Do not write a changeset only to make it pass                                                                                                                                |
| `main has no .github/workflows/...`           | List `.github/workflows/`, find the release workflow, and pass its name with `--workflow`                                                                                                             |
| `it has no "workflow_dispatch" trigger`       | Read [the release convention](release-convention.md), and propose the change to the user                                                                                                              |
| `it needs the inputs`                         | Read [the release convention](release-convention.md), and propose a default for each input                                                                                                            |
| `--workflow must be the name of a file`       | Give only the name, such as `release-plugin.yml`, without the folder                                                                                                                                  |
| `The command "gh" is not installed`           | Ask the user to install the [GitHub CLI](https://cli.github.com/)                                                                                                                                     |
| `"gh ..." failed`                             | Read the message of `gh` above it. `HTTP 401`: ask the user to run `gh auth login`, and look for an old `GH_TOKEN`. `HTTP 404`: the folder is not on `main`, or the account cannot see the repository |
| `started, but gh did not say which run it is` | Do not start it again. Find the run with `gh run list --workflow <file>`                                                                                                                              |
| `Run ... failed, or gh could not follow it`   | Read the run with `gh run view <id> --log-failed`. Do not start it again before you know why                                                                                                          |
| `no version pull request is open`             | Read the log of the run with the command in the message                                                                                                                                               |

## Exit codes

| Code | Meaning                                                                   |
| ---- | ------------------------------------------------------------------------- |
| `0`  | A release can start, or with `--start`, the version pull request is ready |
| `1`  | Anything else, also when there is nothing to release                      |
