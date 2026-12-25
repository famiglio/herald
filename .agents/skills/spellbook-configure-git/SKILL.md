---
name: spellbook-configure-git
description: Adds and updates the Git configuration of @famiglio/git-config for global user defaults or project-local .gitconfig, .gitattributes, and .gitignore files. Use when the user sets up Git defaults on a machine or repository, or wants to fix line endings, aliases, or ignore patterns with the @famiglio configs.
license: MIT
compatibility: Needs Git, Node.js, and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/git-config'
---

# Configure Git

1. See what the repository and the user's global Git configuration already have:

   ```sh
   ls -la .gitconfig .gitattributes .gitignore 2> /dev/null || true
   git config --global --list --show-origin
   ```

2. Ask the user whether they want **project-local** setup (recommended for teams) or **global** setup (personal defaults). Never change global Git settings or overwrite existing `.gitconfig`, `.gitattributes`, or `.gitignore` files without asking first.

3. Install `@famiglio/git-config` (as a dev dependency for project-local setup, or globally for global setup):

   ```sh
   # Project-local
   pnpm add -D @famiglio/git-config
   
   # Global
   pnpm add -g @famiglio/git-config
   ```

4. Apply the configuration from `@famiglio/git-config` (keep unrelated entries and ask before overwriting existing files):

   ```sh
   # Project-local: copy missing .gitattributes/.gitignore (or diff and merge), and include .gitconfig from the package. The pattern also replaces the includes of version 6.
   cp -n node_modules/@famiglio/git-config/assets/.gitattributes .gitattributes
   cp -n node_modules/@famiglio/git-config/assets/.gitignore .gitignore
   git config --local --replace-all include.path ../node_modules/@famiglio/git-config/assets/.gitconfig '(^\.\./\.gitconfig$|@famiglio/git-config/)'
   git config --show-origin --get alias.lg
   
   # Global: locate the package, add the platform config (this is for Linux: use $PKG_ROOT/.gitconfig-macos or $PKG_ROOT/.gitconfig-windows on the others) and .gitconfig, set attributes/excludes if unset, and create ~/.gitconfig.local
   PKG_ROOT="$(pnpm root --global)/@famiglio/git-config/assets"
   git config --global --get-all include.path
   git config --global --add include.path "$PKG_ROOT/.gitconfig-linux"
   git config --global --add include.path "$PKG_ROOT/.gitconfig"
   git config --global core.attributesFile "$PKG_ROOT/.gitattributes"
   git config --global core.excludesFile "$PKG_ROOT/.gitignore"
   touch ~/.gitconfig.local
   ```

   If `.gitattributes` or `.gitignore` already exists in project-local mode, run `diff` against the files in `node_modules/@famiglio/git-config/assets/` and merge missing rules by hand without overwriting project rules. In global mode, check `core.attributesFile` and `core.excludesFile` before setting them and ask if they are already configured.

5. In project-local mode, add the local include command to `package.json`'s `prepare` script (appending with `&&` if `prepare` already exists) because Git does not share `.git/config` across clones:

   ```json
   {
     "scripts": {
       "prepare": "git config --local --replace-all include.path ../node_modules/@famiglio/git-config/assets/.gitconfig \"@famiglio/git-config/\""
     }
   }
   ```

   Then commit `.gitattributes`, `.gitignore`, `package.json`, and `pnpm-lock.yaml`. A `.gitconfig` link in the project, from version 6, is not needed any more: delete it. Git skips an include that does not exist without an error, so check that `git config --show-origin --get alias.lg` names the file in `node_modules`.

6. In global mode, keep personal identity and signing keys (`user.name`, `user.email`, `commit.gpgsign`) in `~/.gitconfig.local`, which loads last.

7. Verify the active configuration and repository files:

   ```sh
   git config --list --show-origin
   git status --short
   ```
