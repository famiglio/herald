# Options of rites sync version plugin

| Option         | What it does                                          | When to use it                                  |
| -------------- | ----------------------------------------------------- | ----------------------------------------------- |
| None           | Only checks                                           | Always first                                    |
| `--fix`        | Writes the version of `package.json` in the manifests | When a manifest has another version             |
| `-h`, `--help` | Shows the help                                        | To see if the installed version has the command |

## The manifests

It reads these files of the current folder, when they exist:

- `.antigravity-plugin/plugin.json`
- `.claude-plugin/plugin.json`
- `plugin.json`

It warns about each one that does not exist, and fails when none exists.

## What it changes

Only with `--fix`, and only the manifests that have another version or none. It puts `version` after `$schema` and `name`, keeps the other fields in their order, and writes the JSON with two spaces of indent. It never creates a manifest.
