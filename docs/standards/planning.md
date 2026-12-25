---
summary: The steps of a plan say what blocks them in one place, and stay in one plan even across repositories, so that anyone can see what can start now.
---

# Planning

Work with several steps has a plan, as [Work on an issue](work-on-issue.md#plan-with-sub-issues) says. Some steps cannot start before others, and some change another repository. These rules make both visible in GitHub, so that nobody has to ask what comes next.

## Rules

### `blocked-by`

When an issue cannot start before another one is closed, you **must** set the "Blocked by" relation of GitHub between them, and **must not** repeat it in the text of the issue or in a field of a project.

**Why:** copies stop agreeing, and then nobody knows which one is true. GitHub shows the relation on both issues, and marks the blocked one.

Good:

```sh
gh issue edit 13 --add-blocked-by 12
```

Bad:

```md
### Depends on

#12
```

### `real-blocker`

An issue **must** block another one only when the second cannot be done without the first.

**Why:** a blocker that is not real stops people who could work now. The order of the steps in the plan already says what we prefer to do first.

Good: the switch for the dark theme is blocked by the issue that adds the colors, because it needs them.

Bad: the page about the dark theme is blocked by an icon, only because the icon comes first in the plan.

### `no-blocked-start`

You **must not** start an issue that has an open blocker. Work on the blocker, or choose another issue.

**Why:** the work is based on something that can still change, and may have to be done again.

Good:

```sh
gh issue view 13 --json blockedBy
```

Bad: a pull request for the switch, while the issue of the colors that it uses is still open.

### `outside-blocker`

When an issue waits for something that is not an issue of ours, it **must** have the label `blocked`, and its text **must** say what it waits for and how to know that the wait is over. Remove the label when it is over.

**Why:** GitHub has no relation for it, and without a check that anyone can do, the issue waits forever.

Good:

```md
Blocked: Codex refuses version 1.1.0 of the schema. The wait is over when `codex plugin add` accepts it.
```

Bad:

```md
On hold for now.
```

### `issue-where-it-changes`

The issue of a step **must** be in the repository that the step changes. A step that changes two repositories is two issues.

**Why:** the people of that repository see the work, and the pull request that does it closes the issue.

Good: a new option of `rites` that the command-line tool needs is an issue of `famiglio/rites`, and it blocks the issue of the tool that uses it.

Bad: an issue of `famiglio/famiglio` that asks to change `famiglio/rites` too.

### `one-plan`

Work with one goal **must** have one plan, also when its steps are in several repositories. The plan goes in the repository that gets the result.

**Why:** with a plan in each repository, no page shows what is left.

Good: the plan of the command-line tool is in `famiglio/famiglio`, and has a sub-issue in `famiglio/rites`.

Bad: a plan in `famiglio/famiglio` and another one in `famiglio/rites`, for the same tool.

### `full-reference`

A reference to an issue **must** be its number, with the owner and the name of the repository when it is in another one.

**Why:** GitHub makes it a link, and shows the title and the state. A short number leads to a different issue in another repository.

Good:

```md
The format comes from famiglio/rede#242.
```

Bad:

```md
The format comes from step 3 of the rede plan.
```

### `shared-project`

Work with steps in several repositories **must** have one GitHub Project, with the plan and all its steps. In a single repository, the plan is enough.

**Why:** the list of issues of a repository shows only its own, so the work in the others is easy to miss.

Good: one project of the organization, with the issues of `famiglio/famiglio`, `famiglio/rites` and `famiglio/rede`.

Bad: a project for each repository, and a plan that needs all of them.
