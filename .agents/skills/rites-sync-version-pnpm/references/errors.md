# Errors of rites sync version pnpm

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                             | What to do                                                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `Outdated:`                                         | Not a failure of the command. Run it again with `--fix`, if the user wants the update             |
| `The command "pnpm" is not installed`               | Ask the user to [install pnpm](https://pnpm.io/installation)                                      |
| `package.json does not exist in the current folder` | Go to the main folder of the project                                                              |
| `packageManager in package.json must be pnpm`       | The project uses another package manager. Stop, and tell the user: do not change it to pnpm       |
| `packageManager must hold an exact version`         | Replace a value such as `pnpm@12` with an exact version, such as `pnpm@12.30.1`                   |
| `pnpm view failed`                                  | Read the message of pnpm, and check the connection to the registry                                |
| `pnpm self-update left ...`                         | The update did not finish. Read the output of pnpm above it, and `git diff`, before you try again |

## Exit codes

| Code | Meaning                                                                                                          |
| ---- | ---------------------------------------------------------------------------------------------------------------- |
| `0`  | Up to date, or updated by `--fix`. A newer major version alone is only a warning                                 |
| `1`  | The version is outdated or missing                                                                               |
| `2`  | The command line is wrong, such as an unknown option                                                             |
| `3`  | The command could not check the version, such as without a `package.json` or without an answer from the registry |
