---
summary: Documentation is written in plain English, says only what is true, and changes together with the code, so that people can trust it.
---

# Documentation

People read documentation when they are stuck or new. They need to find the right page, understand it at once, and trust what it says.

These rules are for every text about a project: the README, the guides, the standards and the comments in pull requests.

## Rules

### `plain-english`

Documentation **must** use plain English: common words, short sentences, and the active voice.

**Why:** many readers are not native speakers, and everyone is in a hurry.

Good:

```text
Run the tests before you push.
```

Bad:

```text
It is recommended that the execution of the test suite be performed prior to pushing.
```

### `one-topic-per-page`

A page **must** cover one topic, and its title must say which one.

**Why:** people find it from the title, and do not read what they do not need.

Good:

```text
docs/development-environment.md
```

Bad:

```text
docs/notes.md
```

### `single-source`

A fact or a rule **must** be written in only one place. Other pages link to it.

**Why:** with two copies, one of them is soon wrong, and nobody knows which.

Good:

```md
Name the branch as [Pull requests](pull-requests.md#branch-name) says.
```

Bad: the README, the guide and `AGENTS.md` each explain how to name a branch.

### `checked-claims`

Documentation **must** say only what someone has checked. Say clearly what is only planned.

**Why:** one wrong sentence makes people doubt all the others.

Good:

```text
The skills are planned. None exists yet.
```

Bad:

```text
The skills work in every agent.
```

### `updated-with-code`

A change **must** update the documentation that describes it, in the same pull request.

**Why:** "later" never comes, and people follow the old steps until then.

Good: a pull request renames a script, and changes the page that names it.

Bad: a pull request renames a script, and the guide still has the old name.

### `working-examples`

A command or an example **must** work when people copy it. Run it before you publish the page.

**Why:** people copy first, and read only when it fails.

Good:

```sh
pnpm test scripts/sync-node-version.test.ts
```

Bad:

```sh
$ pnpm test <your file here...>
```

### `working-links`

A link to another file **must** open a page that exists, and its text must say what the page is about.

**Why:** a broken link stops the reader, and "here" says nothing in a list of links.

Good:

```md
Read [Set up a development environment](docs/development-environment.md).
```

Bad:

```md
For the setup, click [here](docs/setup-old.md).
```

### `recorded-decisions`

A decision that is hard to undo **must** have a record in `docs/adr/`, named `NNNN-short-title.md`. It says why we had to decide, what we chose, what follows from it, and what else we considered.

**Why:** people who arrive later know why, and do not have the same discussion again.

Good:

```text
docs/adr/0003-use-postgresql.md
```

Bad: the reason for the database is in a chat from two years ago.

### `no-rewritten-decisions`

You **must not** change the decision in an accepted record. Write a new record, and link the two.

**Why:** the old record still explains the code that was written at that time.

Good:

```md
Replaced by [0007: Use SQLite](0007-use-sqlite.md).
```

Bad: the record about PostgreSQL now says SQLite, as if it had always been so.

## Exceptions

Text that a tool writes, such as a changelog or the reference of an API, can repeat what is in the code.
