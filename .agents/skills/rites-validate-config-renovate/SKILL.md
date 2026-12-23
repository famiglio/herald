---
name: rites-validate-config-renovate
description: Checks the Renovate configuration with the rites validate config renovate command, and fixes what the validator of Renovate reports. Use when the user asks to check or validate renovate.json, renovate.json5 or .renovaterc, after a change to one of them, when Renovate says that the configuration needs a migration, or when this check fails in CI. Not for choosing how Renovate updates the dependencies.
license: MIT
compatibility: Needs Node.js 26 or later, pnpm, and a connection to the npm registry when Renovate is not installed.
metadata:
  author: famiglio
  package: '@famiglio/rites'
---

# Check the Renovate configuration

1. Check that the project has the command:

   ```sh
   pnpm exec rites validate config renovate --help
   ```

   - If `rites` is not found, ask the user before you add it with `pnpm add -D @famiglio/rites`.
   - If the command is unknown, the installed version is too old. Ask the user before you update it.

2. Read [the options](references/options.md) before you run the command: they say which file it checks.

3. Check the configuration. For a shared preset, such as `default.json`, add its path:

   ```sh
   pnpm exec rites validate config renovate
   ```

   If Renovate is not installed, the command downloads it, so the first run is slow. Read the warnings too: without a configuration, the exit code is 0.

4. If it fails, or warns, find each message in [the errors](references/errors.md), and correct the file. Do not guess the name of an option.

5. Run the check again until it exits with 0, then show the user the difference, and say if it changes what Renovate does.

6. To check the other tools too, use the skill `rites-validate-configs`.
