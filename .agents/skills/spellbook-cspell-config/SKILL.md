---
name: spellbook-cspell-config
description: Sets up CSpell with @famiglio/cspell-config and fixes unknown word errors using English, Spanish, Italian, French, or German configurations, project dictionaries, and cspell:ignore directives. Use when the user creates or changes .config/cspell.yaml or cspell.config.*, adds vocabulary, or fixes spelling errors in a project using spellbook configs.
license: MIT
compatibility: Needs Node.js and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/cspell-config'
---

# Configure CSpell

1. See what the project already has:

   ```sh
   git ls-files | grep -iE 'cspell|project-words'
   cat package.json
   ```

   Do not overwrite an existing `project-words.txt` or remove existing project vocabulary.

2. Install the package and CSpell 10 as dev dependencies:

   ```sh
   pnpm add -D @famiglio/cspell-config cspell
   ```

3. Choose the configuration import that matches the project's languages:
   - `@famiglio/cspell-config/configs/recommended` (English and common programming dictionaries)
   - `@famiglio/cspell-config/configs/recommended-de`, `-es`, `-fr`, or `-it` (English plus one extra language)
   - `@famiglio/cspell-config/configs/polyglot` (English, German, Spanish, French, and Italian)

4. Write `.config/cspell.yaml` and create an empty `.config/cspell/project-words.txt` if missing:

   ```yaml
   $schema: https://raw.githubusercontent.com/streetsidesoftware/cspell/main/cspell.schema.json
   version: '0.2'

   import:
     - '@famiglio/cspell-config/configs/recommended'

   dictionaryDefinitions:
     - name: project-words
       path: './cspell/project-words.txt'
       addWords: true

   dictionaries:
     - project-words

   ignorePaths:
     - '.config/cspell/**'
     - 'docs/standards/**/!(*.local).md'
   ```

5. Add the hidden and public scripts to `package.json`:

   ```json
   {
     "scripts": {
       ".cmd:cspell": "pnpm exec cspell --no-progress --no-summary --validate-directives --show-suggestions",
       "lint:spelling": "pnpm run .cmd:cspell ."
     }
   }
   ```

6. Run the check and read the summary line (`Files checked: 0` means nothing was checked):

   ```sh
   pnpm run lint:spelling
   ```

7. Resolve unknown words without loosening checks:
   - Fix real misspellings in code and docs first.
   - Add recurring project terms in alphabetical order to `.config/cspell/project-words.txt`.
   - Use a `cspell:ignore <word>` comment for a one-off term in a single file.
   - Inspect why a word is known or unknown with `pnpm exec cspell trace --only-found <word>`.
   - Never alter spelling inside test fixtures or snapshots, and never add words only to silence a failure.
