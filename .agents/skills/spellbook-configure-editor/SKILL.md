---
name: spellbook-configure-editor
description: Adds and updates .editorconfig, .vscode/settings.json, and .vscode/extensions.json from @famiglio/ide-config so editors match spellbook formatting, linting, and spell-checking. Use when the user sets up IDE or editor settings, updates .editorconfig or .vscode/*, or fixes editor and Prettier formatting mismatches.
license: MIT
compatibility: Needs Node.js and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/ide-config'
---

# Configure the editor

1. See what the project already has:

   ```sh
   ls -la .editorconfig .vscode 2> /dev/null || true
   cat package.json
   ```

2. Install `@famiglio/ide-config` as a dev dependency:

   ```sh
   pnpm add -D @famiglio/ide-config
   ```

3. Copy any missing editor files from `node_modules/@famiglio/ide-config/assets/` (never overwrite an existing file without asking the user first):

   ```sh
   mkdir -p .vscode
   cp -n node_modules/@famiglio/ide-config/assets/.editorconfig .editorconfig
   cp -n node_modules/@famiglio/ide-config/assets/vscode/settings.json .vscode/settings.json
   cp -n node_modules/@famiglio/ide-config/assets/vscode/extensions.json .vscode/extensions.json
   ```

4. For any file that already exists, compare it with the corresponding file in `node_modules/@famiglio/ide-config/` and merge by hand: add missing sections and properties into `.editorconfig` while keeping project values, and add missing setting keys or extension recommendations into `.vscode/settings.json` and `.vscode/extensions.json` while keeping existing comments. Review with:

   ```sh
   git diff .editorconfig .vscode/
   ```

   In `.vscode/extensions.json`, uncomment any extensions the project uses (such as Vitest, Turborepo, CodeRabbit, Python, Rust, or Go). In `.vscode/settings.json`, uncomment the matching optional settings: CSpell when the project has `.config/cspell.yaml`, and Rust, Python, or Go when it uses the language.

5. Keep `.editorconfig` and `.vscode/settings.json` indentation, line length, and line endings (`tabWidth`, `printWidth`, `endOfLine`, `editor.rulers`) aligned with `@famiglio/prettier-config`, or the editor and Prettier will disagree.

6. Tell the user to reload VS Code, install the recommended extensions, and choose **Allow** when prompted to use the workspace TypeScript version.
