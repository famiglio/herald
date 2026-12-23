# Errors of rites validate standards

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                                    | What to do                                                                    |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `Found ... problems`                                       | Correct each line above it, with [the rules](rules.md)                        |
| `standards/README.md does not exist in the current folder` | Go to the main folder of the project. If it has no standards, stop            |
| `must stay inside the current folder`                      | A file of `standards/` is a link to a file outside the project. Tell the user |

## Exit codes

| Code | Meaning                                            |
| ---- | -------------------------------------------------- |
| `0`  | Every standard and every reference is valid        |
| `1`  | Something is not valid, or the check could not run |
