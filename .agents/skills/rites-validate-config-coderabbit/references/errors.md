# Errors of rites validate config coderabbit

Find the message in the output, and do what the table says. Messages of `rites` itself start with `rites:`.

| Message                                     | What to do                                                                                                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `The CodeRabbit configuration is not valid` | Correct each field that the report above it names. The [CodeRabbit reference](https://docs.coderabbit.ai/reference/configuration) has the names and the values |
| `The command "coderabbit" is not installed` | Ask the user to install the [CodeRabbit CLI](https://docs.coderabbit.ai/cli)                                                                                   |
| `is not a file that exists`                 | Correct the path. It starts from the current folder, so go to the main folder of the project first                                                             |
| `must stay inside the current folder`       | Run the command from a folder that contains the file. Links that lead outside do not work either                                                               |
| `Pass at most one configuration file`       | Check one file at a time                                                                                                                                       |

## Exit codes

| Code  | Meaning                                                    |
| ----- | ---------------------------------------------------------- |
| `0`   | The configuration is valid                                 |
| Not 0 | The configuration is not valid, or the check could not run |
