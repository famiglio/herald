# Options of rites sync version node

| Option          | What it does                                   | When to use it                                     |
| --------------- | ---------------------------------------------- | -------------------------------------------------- |
| None            | Only checks, against the latest release of all | Only if the project uses releases that are not LTS |
| `--lts`         | Accepts only LTS releases                      | Almost always                                      |
| `--fix`         | Writes the new versions                        | When the user asked for the update                 |
| `--allow-major` | Accepts a newer major version                  | Only after a yes of the user                       |
| `--json`        | Prints the result as JSON, with a `status`     | In a script. For the user, the text is enough      |
| `-h`, `--help`  | Shows the help                                 | To see if the installed version has the command    |

## How it chooses the version

- It stays in the major version of `.nvmrc`, and warns when a newer one exists.
- Without `.nvmrc`, it takes the latest release that the options accept, of any major version. Tell the user before `--fix`.
- `.nvmrc` gets the exact version, such as `26.15.1`. `engines.node` gets the major version, such as `>=26`.

## What it changes

Only with `--fix`: `.nvmrc`, which it creates if it is missing, and `engines.node` in `package.json`. It does not install Node.js, and does not touch Dockerfiles, workflows or `@types/node`.
