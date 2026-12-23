---
name: rites-validate-config-coderabbit
description: Checks .coderabbit.yaml with the rites validate config coderabbit command, and fixes what the CodeRabbit CLI reports. Use when the user asks to check or validate the CodeRabbit configuration, after a change to .coderabbit.yaml, or when this check fails in CI. Not for running a CodeRabbit review, or for choosing its settings.
license: MIT
compatibility: Needs Node.js 26 or later, pnpm, and the CodeRabbit CLI.
metadata:
  author: famiglio
  package: '@famiglio/rites'
---

# Check the CodeRabbit configuration

1. Check that the project has the command:

   ```sh
   pnpm exec rites validate config coderabbit --help
   ```

   - If `rites` is not found, ask the user before you add it with `pnpm add -D @famiglio/rites`.
   - If the command is unknown, the installed version is too old. Ask the user before you update it.
   - If `coderabbit` is missing, ask the user to install the [CodeRabbit CLI](https://docs.coderabbit.ai/cli). The check needs no login.

2. Read [the options](references/options.md) before you run the command.

3. Check the file. The default is `.coderabbit.yaml`. For another one, add its path:

   ```sh
   pnpm exec rites validate config coderabbit
   ```

4. If it fails, find the message in [the errors](references/errors.md). Then read the report of `coderabbit` above the last line, and correct each field that it names. Do not guess a name or a value. If you must remove a setting that does not exist any more, tell the user what it did.

5. Run the check again until it exits with 0, then show the user the difference.

6. To check the other tools too, use the skill `rites-validate-configs`.
