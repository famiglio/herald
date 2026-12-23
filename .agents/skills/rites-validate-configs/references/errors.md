# Errors of rites validate configs

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                                | What to do                                                                                                       |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `... configuration checks failed: <names>`             | Use the skill of each tool that it names                                                                         |
| `<name>: The command ... is not installed`             | If the project uses the tool, ask the user to install it. If it does not, run only the checks of the other tools |
| `<name>: ".coderabbit.yaml" is not a file that exists` | The project does not use CodeRabbit, or the file has another name                                                |
| `No Renovate configuration found`                      | A warning. It does not make the command fail                                                                     |

## Exit codes

| Code | Meaning                                                           |
| ---- | ----------------------------------------------------------------- |
| `0`  | Every check passed                                                |
| `1`  | At least one check failed, or could not run. The others still ran |

The command has no options except `--help`, and you cannot leave a check out.
