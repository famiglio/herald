# Errors of rites sync

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                              | What to do                                                                                   |
| ------------------------------------ | -------------------------------------------------------------------------------------------- |
| `--origin and --dest are required`   | Give both options                                                                            |
| `Source path does not exist`         | Correct the path. It starts from the current folder                                          |
| `no source or target folder matched` | A warning, with the code `0`. Nothing was copied: correct the pattern, or create the folders |
| `Package is not installed`           | Install the dependencies of the project, or correct the name of the package                  |
| `Invalid package name`               | Write the source as `npm:<package>/<path>`                                                   |
| `Source path leaves its package`     | Remove the `..` from the path                                                                |
| `Sources ... both copy to ...`       | Two sources have the same name. Ask the user which one they want, or use two folders         |

## Exit codes

| Code | Meaning                                                                    |
| ---- | -------------------------------------------------------------------------- |
| `0`  | It copied the files, or a pattern matched nothing and it printed a warning |
| `1`  | An option is missing or wrong, or a copy failed                            |

When a copy fails halfway, some targets already have the file. Read `git status --short` before you run it again.
