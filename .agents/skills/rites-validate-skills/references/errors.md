# Errors of rites validate skills

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                                    | What to do                                                                         |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `skills are not valid`                                     | Correct each line above it, with [the rules](rules.md)                             |
| `is not a file or a folder that exists`                    | Give the folder of the skills. The default is `skills`                             |
| `no SKILL.md found`                                        | A warning, with the code `0`. Nothing was checked: correct the path or the pattern |
| `must stay inside the current folder`                      | Run the command from a folder that contains the skills                             |
| `is not a path that exists, or a valid regular expression` | Correct the value of `--ignore`                                                    |
| `--include-gitignore works only in a Git repository`       | Leave the option out                                                               |

## Exit codes

| Code | Meaning                                                      |
| ---- | ------------------------------------------------------------ |
| `0`  | Every skill is valid, or it found none and printed a warning |
| `1`  | A skill is not valid, or the check could not run             |
