---
name: rites-release
description: Checks that a Changesets release can start on GitHub, and starts it, with the rites release command. Use when the user asks to start, trigger or launch a release now, to see if a release is ready or which changesets wait on main, or when rites release fails. Not for writing a changeset, or for publishing to npm by hand.
license: MIT
compatibility: Needs Node.js 26 or later, pnpm, and the GitHub CLI (gh), signed in.
metadata:
  author: famiglio
  package: '@famiglio/rites'
---

# Start a release

1. Check that the project has the command:

   ```sh
   pnpm exec rites release --help
   ```

   - If `rites` is not found, ask the user before you add it with `pnpm add -D @famiglio/rites`.
   - If the command is unknown, the installed version is too old. Ask the user before you update it.
   - If `gh` is missing or not signed in, ask the user to install it or to run `gh auth login`.

2. Read [the options](references/options.md) before you run the command, and [the release convention](references/release-convention.md), which the repository must follow.

3. Check the release. This starts nothing:

   ```sh
   pnpm exec rites release
   ```

   If it fails, find the message in [the errors](references/errors.md), and do what it says. If there is nothing to release, stop.

4. Show the user the changesets that the check listed, and ask for a yes before you start. The release runs on GitHub, where other people see it. If the user only wanted to know the state, stop here.

5. Start it, with the same `--workflow` as in the check:

   ```sh
   pnpm exec rites release --start
   ```

   It waits until the workflow ends, which can take some minutes, so give the command enough time. If it stops halfway, do not start it again: find the run with `gh run list --workflow <file>`, and follow that one. For any other failure, read [the errors](references/errors.md) first.

6. Give the user the address of the version pull request that the command prints. Do not merge it, and do not approve the publish: a person reads the changelog and does both.
