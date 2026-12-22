# Contributing

Thank you for your help with Herald.

## Set up

1. Install Node.js, in the version of `.nvmrc`, and pnpm, in the version of
   `packageManager` in `package.json`.
2. Run `pnpm install`. It also installs the Git hooks of Lefthook.
3. Run `pnpm lint+fmt:check`, `pnpm lint:spelling`, `pnpm lint:types` and
   `pnpm test`. They end
   without errors.

## Scripts

| Script                     | What it does                                             | Changes files |
| -------------------------- | -------------------------------------------------------- | ------------- |
| `pnpm lint`                | Checks the code with ESLint                              | No            |
| `pnpm lint:fix`            | Fixes what ESLint can fix                                | Yes           |
| `pnpm fmt`                 | Checks the format with Prettier                          | No            |
| `pnpm fmt:fix`             | Formats the files with Prettier                          | Yes           |
| `pnpm lint+fmt:check`      | Runs `lint`, then `fmt`                                  | No            |
| `pnpm lint+fmt:fix`        | Runs `lint:fix`, then `fmt:fix`                          | Yes           |
| `pnpm lint:types`          | Checks the types with TypeScript                         | No            |
| `pnpm test`                | Runs the tests                                           | No            |
| `pnpm test:coverage`       | Runs the tests, and shows the coverage                   | No            |
| `pnpm lint:commit`         | Checks the commit messages of the branch with Commitlint | No            |
| `pnpm lint:spelling`       | Checks the spelling with CSpell                          | No            |
| `pnpm validate:configs`    | Checks the configs of the tools, such as Lefthook        | No            |
| `pnpm commit`              | Writes a commit message with a prompt                    | No            |
| `pnpm sync:fix:config:git` | Adds the spellbook Git settings to this clone            | Yes           |

## Git hooks

Lefthook runs these at each commit, on the staged files only:

- `pre-commit`: ESLint and Prettier fix the files, then CSpell checks the spelling.
- `commit-msg`: Commitlint checks the message.

After a pull or a checkout that changes `pnpm-lock.yaml`, it runs `pnpm install`. CI runs every check on the whole project, so a skipped hook does not skip a check.

## Make a change

1. Open an issue, or pick one from the plan in the issues.
2. Make a branch from `main`.
3. Follow the standards that cover the files you change. [AGENTS.md](AGENTS.md)
   lists them, in `docs/standards/`.
4. Open a draft pull request. Say which checks you ran, and which you did not.

A person reviews and merges each pull request.

## Report a vulnerability

Do not open a public issue. Read [Security](SECURITY.md).
