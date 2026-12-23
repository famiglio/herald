---
name: rites-sync-version-plugin
description: Checks that the agent plugin manifests of a project, such as .claude-plugin/plugin.json, have the version of package.json, and updates them with the rites sync version plugin command. Use when the user asks to sync, bump or check the version of a plugin, after changeset version changes package.json, or when rites sync version plugin fails. Not for choosing the next version or writing the changelog.
license: MIT
compatibility: Needs Node.js 26 or later, and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/rites'
---

# Sync the version of a plugin

1. Check that the project has the command:

   ```sh
   pnpm exec rites sync version plugin --help
   ```

   - If `rites` is not found, ask the user before you add it with `pnpm add -D @famiglio/rites`.
   - If the command is unknown, the installed version is too old. Ask the user before you update it.

2. Read [the options](references/options.md) before you run the command: they say which manifests it reads, and what it changes.

3. Check the manifests. This changes nothing:

   ```sh
   pnpm exec rites sync version plugin
   ```

   `Different from package.json:` means that a manifest needs the update, and is not a failure of the command. For any other failure, find the message in [the errors](references/errors.md).

   If every manifest has the version, tell the user, and stop.

4. Write the version of `package.json` in the manifests:

   ```sh
   pnpm exec rites sync version plugin --fix
   ```

   It takes the version of `package.json` as true. If that version is wrong, stop and tell the user: do not change `package.json` to match a manifest.

5. Read what changed:

   ```sh
   git diff --stat
   ```

   The manifests belong in the same commit as the change to `package.json`.
