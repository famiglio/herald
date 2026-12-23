# Errors of rites validate config renovate

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                                      | What to do                                                                                                                                              |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Config migration necessary`                                 | Apply the lines with `+` and `-` of the report to the file. Keep its comments and its order                                                             |
| `Invalid configuration option`                               | Look up the name in the [options of Renovate](https://docs.renovatebot.com/configuration-options/). An option in the wrong place gives this message too |
| `No Renovate configuration found`                            | A warning, with the code `0`. If the project uses Renovate, look for a file with a wrong name                                                           |
| `The installed Renovate is outdated`                         | A warning. If the check refuses an option that the documentation has, ask the user to update `renovate`                                                 |
| `Could not check whether the installed Renovate is outdated` | A warning. The check still ran                                                                                                                          |
| `package.json has no "renovate"`                             | The configuration is in another file. Leave out the path                                                                                                |
| `Could not read package.json`                                | Correct the JSON of the file                                                                                                                            |
| `The command "npx" is not installed`                         | Ask the user to install pnpm or npm, or to add `renovate` to the project                                                                                |
| `is not safe in a shell`                                     | The path has a space or another special character. Ask the user before you rename the file                                                              |
| Errors of pnpm or npm about the network                      | The download failed, and the file was not checked. Try again                                                                                            |
| `is not a file that exists`                                  | Correct the path. It starts from the current folder, so go to the main folder of the project first                                                      |
| `must stay inside the current folder`                        | Run the command from a folder that contains the file. Links that lead outside do not work either                                                        |
| `Pass at most one configuration file`                        | Check one file at a time                                                                                                                                |

## Exit codes

| Code  | Meaning                                                    |
| ----- | ---------------------------------------------------------- |
| `0`   | The configuration is valid, or there is none               |
| Not 0 | The configuration is not valid, or the check could not run |
