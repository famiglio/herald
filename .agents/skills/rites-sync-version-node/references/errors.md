# Errors of rites sync version node

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                             | What to do                                                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `Outdated:`                                         | Not a failure of the command. Run it again with `--fix`, if the user wants the update                                           |
| `package.json does not exist in the current folder` | Go to the main folder of the project                                                                                            |
| `.nvmrc must hold an exact version`                 | Replace a value such as `lts/*` or `26` with an exact version, such as `26.15.1`. Tell the user                                 |
| `has no LTS release`                                | The project uses a major version without LTS. Ask the user: drop `--lts`, or move to another major version with `--allow-major` |
| `https://nodejs.org/dist/index.json did not answer` | Check the connection, and do not write a version from memory                                                                    |
| `https://nodejs.org/dist/index.json answered`       | The website or the connection has a problem. Try again later, and do not write a version from memory                            |

## Exit codes

| Code | Meaning                                                                                                        |
| ---- | -------------------------------------------------------------------------------------------------------------- |
| `0`  | Up to date, or updated by `--fix`. A newer major version alone is only a warning                               |
| `1`  | A version is outdated or missing, or the files disagree                                                        |
| `2`  | The command line is wrong, such as an unknown option                                                           |
| `3`  | The command could not check the version, such as without a `package.json` or without an answer from nodejs.org |
