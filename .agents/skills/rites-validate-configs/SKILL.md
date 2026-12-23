---
name: rites-validate-configs
description: Checks the CodeRabbit, Lefthook and Renovate configurations of a project at once with the rites validate configs command. Use when the user asks to check or validate all the configurations or tool configs of a project, before a push that changes more than one of them, or when rites validate configs fails in CI. For only one tool, use the skill of that tool.
license: MIT
compatibility: Needs Node.js 26 or later, pnpm, Git, the CodeRabbit CLI, and Lefthook.
metadata:
  author: famiglio
  package: '@famiglio/rites'
---

# Check every configuration

1. Check that the project has the command:

   ```sh
   pnpm exec rites validate configs --help
   ```

   - If `rites` is not found, ask the user before you add it with `pnpm add -D @famiglio/rites`.
   - If the command is unknown, the installed version is too old. Ask the user before you update it.

2. Run every check:

   ```sh
   pnpm exec rites validate configs
   ```

   The checks run at the same time, so their reports can be mixed. The last line names the ones that failed. For any other message, read [the errors](references/errors.md).

3. For each check that failed, use the skill of its tool. It runs that check alone, and fixes the file:
   - CodeRabbit: `rites-validate-config-coderabbit`
   - Lefthook: `rites-validate-config-lefthook`
   - Renovate: `rites-validate-config-renovate`

   If a skill is not installed, run `pnpm exec rites validate config <tool>`, and correct what it reports.

4. If the project does not use CodeRabbit or Lefthook, this command always fails. Do not add a configuration only to make it pass: run the commands of the tools that the project uses, and tell the user.

5. Run every check again until the last line says that all of them passed.
