# Options of rites release

| Option              | What it does                                                                                     | When to use it                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| None                | Only checks, and lists the changesets                                                            | Always first                                                                      |
| `--start`           | Starts the workflow, waits for it, and prints the version pull request                           | Only after a yes of the user                                                      |
| `--workflow <file>` | Uses another workflow than `release-packages.yml`. Give the name of the file, without its folder | When the release workflow has another name. Give it to the check and to the start |
| `--help`            | Shows the help                                                                                   | To see if the installed version has the command                                   |

## What it reads and changes

- It reads `main` on GitHub. The current branch, local files and changesets that are not merged do not count.
- It changes no local files.
- With `--start`, the workflow opens or updates the version pull request, from the `changeset-release/main` branch.
- It never merges, tags or publishes.
