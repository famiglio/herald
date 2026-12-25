---
summary: Agent skills are named with a verb and an object, and describe when to use them, so that people and agents choose the right one.
---

# Skills

A skill holds the steps of one task for an AI agent. Its name and its description are all that an agent sees before it decides to load it, so they must be clear. These rules also keep a skill working in every agent that supports the [Agent Skills specification](https://agentskills.io/specification).

## Rules

### `valid-name`

The `name` **must** be the same as the folder of the skill, with at most 64 lowercase letters, numbers and `-`. It must not start or end with `-`, contain `--`, or contain the words `anthropic` or `claude`.

**Why:** these limits come from the specification and from [Anthropic](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). Some agents refuse a skill that breaks them.

Good:

```text
review-code
```

Bad:

```text
Review_Code
review--code
ask-claude
```

### `verb-and-object`

The name **must** be an imperative verb and its object. When [`project-prefix`](#project-prefix) asks for the name of the project, the verb and its object come after it.

Other forms are valid in the specification, but we do not use them:

| Form                             | Example                      | Write instead                     |
| -------------------------------- | ---------------------------- | --------------------------------- |
| Gerund, which Anthropic suggests | `reviewing-code`             | `review-code`                     |
| Noun                             | `code-review`                | `review-code`                     |
| Verb alone                       | `review`                     | `review-code`                     |
| Vague                            | `helper`, `utils`, `tools`   | What the skill does               |
| Generic                          | `data`, `files`, `documents` | The task, such as `convert-files` |

**Why:** it reads as an order, both in a command such as `/rede:review-code` and in a list. All the names look alike.

Good:

```text
review-code
write-tests
configure-renovate
rites-validate-skills
```

Bad:

```text
reviewing-code
code-review
helper
rites-skills
```

### `usual-verbs`

The name **must** start with the verb of this table that fits, after the name of the project if [`project-prefix`](#project-prefix) asks for it. If none fits, choose a clear verb, and use it for every skill of the same kind.

| Verb        | Use it to                                       | Example                |
| ----------- | ----------------------------------------------- | ---------------------- |
| `write`     | Create a text or code from nothing              | `write-tests`          |
| `review`    | Read work, and give an opinion on it            | `review-pull-request`  |
| `audit`     | Compare something with rules, and list the gaps | `audit-github-actions` |
| `configure` | Set up a tool                                   | `configure-renovate`   |
| `install`   | Copy files of the plugin to a project           | `install-standards`    |
| `update`    | Move something that exists to a newer state     | `update-dependencies`  |
| `fix`       | Repair something that is broken                 | `fix-failing-checks`   |
| `publish`   | Send something to its users                     | `publish-package`      |

**Why:** with one verb for each kind of task, people can guess a name, and know what the skill will do.

Good:

```text
configure-renovate
configure-lefthook
spellbook-configure-eslint
```

Bad:

```text
configure-renovate
setup-lefthook
spellbook-setup-eslint
```

### `specific-object`

The object **must** name the exact thing, in full words.

**Why:** a short or general name does not tell two skills apart.

Good:

```text
review-pull-request
configure-renovate
```

Bad:

```text
review-pr
configure-tool
```

### `no-plugin-name`

The name of a skill in a plugin **must not** repeat the name of the plugin.

**Why:** agents already show the plugin before the name, so the name only gets longer.

Good:

```text
/rede:write-commit
```

Bad:

```text
/rede:write-rede-commit
```

### `project-prefix`

The name of a skill that people install outside a plugin, such as with `npx skills add`, **must** start with the name of the project that ships it.

**Why:** outside a plugin, nothing else says where a skill comes from, and two projects can ship skills with the same name in the same folder.

Good, for a skill of `rites`:

```text
rites-validate-skills
```

Bad:

```text
validate-skills
```

### `clear-description`

The `description` **must** say what the skill does, then when to use it, starting with "Use when". It must be in the third person, with at most 1024 characters.

**Why:** the agent chooses a skill by its description. A vague one is never loaded, or is loaded at the wrong time.

Good:

```yaml
description: Reviews a pull request for bugs and missing tests. Use when the user asks to review a PR or a diff.
```

Bad:

```yaml
description: Helps with pull requests.
```

### `tested-description`

Before a skill is merged, someone **must** ask an agent for the task in their own words, without the name of the skill, and see that the agent loads it.

**Why:** it is the only way to know that the description works.

Good: "Can you look at my PR?" loads `review-pull-request`.

Bad: the skill was tried only with `/rede:review-pull-request`.

### `one-skill-per-task`

A task **must** have only one skill. If a skill already covers the task, extend it.

**Why:** with two skills for one task, the agent can choose the wrong one, and people have to update both.

Good:

```text
review-pull-request
```

Bad:

```text
review-pull-request
review-changes
```

### `numbered-steps`

`SKILL.md` **must** have a title, and then the task as numbered steps.

**Why:** the agent follows the steps in order, and does not skip one.

Good, in `review-pull-request/SKILL.md`:

```md
---
name: review-pull-request
description: Reviews a pull request for bugs, security problems and missing tests. Use when the user asks to review a PR or a diff, or before a pull request is marked as ready.
---

# Review a pull request

1. Read the description of the pull request, and the whole diff.
2. Look for security problems with the [checklist](references/security-checklist.md).
3. Write the comments with the [template](assets/review-template.md).
```

Bad:

```md
Reviews are important. Pay attention to security, and write good comments.
```

### `short-skill-file`

`SKILL.md` **must** have fewer than 500 lines. Move the details to `references/`.

**Why:** the agent loads the whole file every time, and it takes space from the work itself.

Good: a `SKILL.md` with the steps, and a link to `references/security-checklist.md`.

Bad: a `SKILL.md` of 900 lines, with the whole checklist inside.

### `standard-folders`

A skill **must** have a `SKILL.md`, written exactly like this. Its other files must go in `references/` for details to read, `assets/` for files to copy, and `scripts/` for programs to run.

**Why:** agents look for these names, and people find the files without searching.

Good:

```text
review-code/
  SKILL.md
  references/security-checklist.md
  assets/review-template.md
```

Bad:

```text
review-code/
  skill.md
  stuff/doc2.md
```

### `direct-references`

`SKILL.md` **must** link directly to each file in `references/`.

**Why:** an agent may read only a part of a file that it reaches through another one.

Good: `SKILL.md` links to both `security-checklist.md` and `test-checklist.md`.

Bad: `SKILL.md` links to `security-checklist.md`, which links to `test-checklist.md`.

### `linked-standards`

A skill that applies a standard **must** tell the agent to read it, and **must not** copy its rules. The agent looks for the standard in this order:

| File                                            | What it has                                                 |
| ----------------------------------------------- | ----------------------------------------------------------- |
| `docs/standards/<standard>.local.md`            | The changes of the project. They win over the other files   |
| `docs/standards/<standard>.md`                  | The standard that the project installed                     |
| `${CLAUDE_PLUGIN_ROOT}/standards/<standard>.md` | The standard of the plugin, only if the project has no copy |

The skill must also say in words where the folder of the plugin is, and let the agent read it with `allowed-tools`.

**Why:** a project can change a rule, and its choice wins. A copy inside the skill becomes wrong when the standard changes. Claude Code replaces the variable with the folder of the plugin. Other agents, such as Antigravity and Codex, do not, and find the folder from the words.

Good:

```md
---
name: write-commit
description: Writes Git commits that hold one change each. Use when the user asks to commit.
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/standards/**)
---

# Write a commit

1. See which standards the project has: `ls docs/standards`.
2. Read the `git-commits` standard:
   - If the project has `docs/standards/git-commits.md`, read it, and not the one of the plugin.
   - If it does not, read `${CLAUDE_PLUGIN_ROOT}/standards/git-commits.md`. It is in the plugin: the `standards/` folder is two levels above the folder of this skill.
   - If the project has `docs/standards/git-commits.local.md`, read it too. It wins where the two differ.
```

Bad:

```md
1. Read `standards/git-commits.md`.
```

### `english-names`

Names and descriptions **must** be in English.

**Why:** people with different languages use the same skills.

Good:

```text
review-code
```

Bad:

```text
rivedi-codice
```
