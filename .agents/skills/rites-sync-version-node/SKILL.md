---
name: rites-sync-version-node
description: Checks the Node.js version of a project, in .nvmrc and engines.node of package.json, against the latest release, and updates it with the rites sync version node command. Use when the user asks to update, bump or check Node.js in a project, to move to a newer LTS, or when rites sync version node fails. Not for installing Node.js on the computer.
license: MIT
compatibility: Needs Node.js 26 or later, and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/rites'
---

# Update Node.js in a project

1. Check that the project has the command:

   ```sh
   pnpm exec rites sync version node --help
   ```

   - If `rites` is not found, ask the user before you add it with `pnpm add -D @famiglio/rites`.
   - If the command is unknown, the installed version is too old. Ask the user before you update it.

2. Read [the options](references/options.md) before you run the command: they say how it chooses the version, and what it changes.

3. Check the version. This changes nothing. Keep `--lts`, unless the user wants releases that are not LTS:

   ```sh
   pnpm exec rites sync version node --lts
   ```

   `Outdated:` means that there is an update, and is not an error. For any other failure, find the message in [the errors](references/errors.md).

   If it says that everything is up to date, tell the user, and stop. If it warns about a newer major version, tell the user, but do not move to it without a yes.

4. If the user asked for the update, write the new version:

   ```sh
   pnpm exec rites sync version node --lts --fix
   ```

   For a newer major version, read its release notes, tell the user what breaks, and add `--allow-major` only after a yes.

5. Look for other places that name the version, which the command does not change, such as a Dockerfile, a workflow or the major version of `@types/node`:

   ```sh
   git diff
   git grep -nE 'node:[0-9]+|node-version|@types/node'
   ```

6. Tell the user to install the new version, such as with `nvm install`, because the command does not. Run the tests of the project with it, and say which version ran them.

7. If the user wants to update pnpm too, use the skill `rites-sync-version-pnpm`.
