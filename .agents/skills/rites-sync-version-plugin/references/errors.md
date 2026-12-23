# Errors of rites sync version plugin

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                             | What to do                                                                       |
| --------------------------------------------------- | -------------------------------------------------------------------------------- |
| `Different from package.json:`                      | Not a failure of the command. Run it again with `--fix`                          |
| `package.json does not exist in the current folder` | Go to the main folder of the project                                             |
| `package.json must have a version`                  | Stop, and ask the user which version the project has. Do not choose one yourself |
| `No plugin manifest found in the current folder`    | Go to the folder of the plugin. If the project has no plugin, stop               |
| `Could not read <file>`                             | Correct the JSON of that file, and keep its fields                               |
| `<file> must hold a JSON object`                    | The manifest is a list or `null`. Stop, and tell the user                        |

## Exit codes

| Code | Meaning                                                            |
| ---- | ------------------------------------------------------------------ |
| `0`  | Every manifest has the version, or `--fix` updated them            |
| `1`  | A manifest has another version or none, or the check could not run |
