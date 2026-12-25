# Options of rites sync version pnpm

| Option          | What it does                               | When to use it                                  |
| --------------- | ------------------------------------------ | ----------------------------------------------- |
| None            | Only checks                                | Always first                                    |
| `--fix`         | Updates pnpm with `pnpm self-update`       | When the user asked for the update              |
| `--allow-major` | Accepts a newer major version              | Only after a yes of the user                    |
| `--json`        | Prints the result as JSON, with a `status` | In a script. For the user, the text is enough   |
| `-h`, `--help`  | Shows the help                             | To see if the installed version has the command |

## How it chooses the version

- It stays in the major version of `packageManager`, and warns when a newer one exists.
- Without `packageManager`, it takes the latest release.
- It never moves to an older version.
- It also warns when the pnpm that runs is not the one of `packageManager`.

## What it changes

Only with `--fix`:

- `packageManager` in `package.json`
- `pnpm-lock.yaml`, in some projects
- the pnpm of the computer, for the other projects too
