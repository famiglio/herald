# Errors of rites validate config lefthook

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                   | What to do                                                                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `Fix the errors above`                    | Correct each key that the report above it names. The [Lefthook documentation](https://lefthook.dev/configuration/) has the names and the values |
| `No config files with names`              | Go to the main folder of the project. If there is no configuration there either, ask the user if the project should have one                    |
| `The command "lefthook" is not installed` | If `lefthook` is in `package.json`, install the dependencies and use `pnpm exec`. If not, ask the user before you add it                        |
| `only in a Git repository`                | Go to the folder of the project. Do not run `git init` without asking                                                                           |

## Exit codes

| Code  | Meaning                                                               |
| ----- | --------------------------------------------------------------------- |
| `0`   | The configuration is valid                                            |
| Not 0 | The configuration is missing or not valid, or the check could not run |

The command has no options except `--help`. Lefthook finds its usual files itself, such as `lefthook.yml`, `.lefthook.yml` and `.config/lefthook.yml`.
