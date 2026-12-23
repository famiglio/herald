# Options of rites validate skills

| Argument or option    | What it does                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------- |
| `[path ...]`          | Folders, files or glob patterns inside the current folder. The default is `skills`       |
| `--ignore <path>`     | Skips a path. If the path does not exist, it is a regular expression. Repeat it for more |
| `--include-gitignore` | Skips what Git ignores too                                                               |
| `-h`, `--help`        | Shows the help                                                                           |

- Put patterns and regular expressions in single quotes.
- It always skips `.git`, and does not follow links inside a folder. In a project where `.claude/skills/` has links to `.agents/skills/`, check `.agents/skills`.
- It changes nothing, and there is no `--fix`.
