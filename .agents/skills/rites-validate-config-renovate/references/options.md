# Options of rites validate config renovate

| Argument or option | What it does                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `[file]`           | The file to check, inside the current folder. Without it, the command finds the configuration |
| `-h`, `--help`     | Shows the help                                                                                |

## Which file it checks

Without a file, it takes the first one that exists, in this order, as Renovate does:

1. `renovate.json`, `renovate.jsonc`, `renovate.json5`
2. The same three names in `.github/`, and then in `.gitlab/`
3. `.renovaterc`, `.renovaterc.json`, `.renovaterc.jsonc`, `.renovaterc.json5`
4. The `renovate` and `renovate-config` fields of `package.json`

If two of them exist, Renovate ignores the second one: tell the user. A shared preset, such as `default.json`, is not in the list, so give its path.

## Which validator it uses

1. `renovate-config-validator`, if it is installed. It warns when a newer major version exists.
2. `pnpm dlx`, which downloads Renovate.
3. `npx`, if pnpm is not installed.

It runs with `--strict`, so a configuration that needs a migration fails too. It changes nothing in the project, and there is no `--fix`.
