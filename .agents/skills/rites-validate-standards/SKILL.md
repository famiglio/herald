---
name: rites-validate-standards
description: Checks the standards in standards/ against the format of the Famiglio standards, and the links and rule names that the documents of the project use, with the rites validate standards command, and fixes what it reports. Use when the user asks to check or validate the standards, after a change to a standard or to a document that names a rule, or when this check fails in CI. Not for writing a new standard, or for checking code against a standard.
license: MIT
compatibility: Needs Node.js 26 or later, and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/rites'
---

# Check the standards

1. Check that the project has the command:

   ```sh
   pnpm exec rites validate standards --help
   ```

   - If `rites` is not found, ask the user before you add it with `pnpm add -D @famiglio/rites`.
   - If the command is unknown, the installed version is too old. Ask the user before you update it.

2. Read [the options](references/options.md) before you run the command: they say which files it reads.

3. Check the standards from the main folder of the project:

   ```sh
   pnpm exec rites validate standards
   ```

   Each problem starts with the file and the line. For a message that is not a problem of a standard, read [the errors](references/errors.md).

4. Correct each problem with [the rules](references/rules.md).
   - A missing reason or example needs to be true. Ask the user if you do not know why the rule exists.
   - Before you rename a rule, find every place that names it, and correct them too: the command checks them.
   - Do not change what a rule asks only to pass the check.

5. Run the check again until it exits with 0, then show the user the difference.
