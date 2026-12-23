# Rules of rites validate skills

Each line of the report starts with one of these rules.

| Rule                | What the skill needs                                                                                           | How to correct it                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `specification`     | Valid YAML at the start, with only the fields of the [specification](https://agentskills.io/specification)     | Put quotes around a value with `: `. Move an unknown field to `metadata`            |
| `valid-name`        | A name of up to 64 lowercase letters, numbers and `-`, the same as its folder, without "claude" or "anthropic" | Correct the one that is wrong: the name or the folder                               |
| `verb-and-object`   | A name with a verb and its object                                                                              | `reviewing` and `code-review` become `review-code`. Ask before you rename           |
| `no-plugin-name`    | A name without the name of the plugin that holds it                                                            | Remove it. Ask before you rename                                                    |
| `clear-description` | Up to 1024 characters, in the third person: what it does, then "Use when"                                      | Read the steps, and write what they really do                                       |
| `numbered-steps`    | A title at the start, and the task as numbered steps                                                           | Turn the text into steps, and keep each instruction                                 |
| `short-skill-file`  | Fewer than 500 lines                                                                                           | Move the details to `references/`, and link them                                    |
| `standard-folders`  | A file named exactly `SKILL.md`, and other files only in `references/`, `assets/` or `scripts/`                | Move the file, and correct the links to it                                          |
| `direct-references` | A link from `SKILL.md` to every file in `references/`                                                          | Add the link to the step that needs the file. Delete a file only if the user agrees |
