---
summary: The plan and the progress of the work live in GitHub issues, so that another person or agent can continue it at any time.
---

# Work on an issue

The plan and the progress of the work live in GitHub issues, not in a chat or in one person's head. Work can stop at any moment, and anyone can then read the issues and continue.

A small change does not need an issue: it can go straight to a [pull request](pull-requests.md), which has the rules for the branch, the review and the merge.

## Rules

### `continue-open-work`

Before you start, you **must** read the state of the repository, the open issues and the open pull requests. If someone already started the same work, continue it there.

**Why:** two people, or two agents, do not do the same work twice.

Good:

```sh
git status --short
gh issue list
gh pr list
```

Bad: a second plan for a dark theme, while the first one is still open.

### `no-duplicate-issue`

Before you open an issue, you **must** look for one about the same problem or idea, closed issues included. If there is one, add what you know in a comment.

**Why:** everything about a problem stays in one place.

Good:

```sh
gh issue list --state all --search "dark theme"
```

Bad: three issues about the same broken link.

### `agreed-large-change`

A large change **must** have an issue that a maintainer agreed to before the work starts. A change is large when it needs more than one pull request, or changes how people use the project.

**Why:** nobody loses days on something that the project does not want.

Good: an issue that proposes a new format for the settings, with a "yes" from a maintainer, and then the code.

Bad: a pull request of 2,000 lines that nobody expected.

### `no-public-vulnerability`

A public issue **must not** describe a security problem. Report it in private, as the `SECURITY.md` of the project says.

**Why:** attackers read the issues too, and the fix is not ready yet.

Good: a private report, from the **Security** tab of the repository.

Bad: an issue called "Anyone can read the tokens of other users".

### `clear-issue`

An issue **must** have a title that is an order, and a body that says what to change, why, and how to check the result. Use the forms of the repository, if there are any.

**Why:** someone who was not in the conversation can do the work.

Good:

```md
# Add the theme colors

**What:** add the light and dark colors to `theme.css`.
**Why:** the dark theme needs them.
**How to check:** both color sets pass the contrast check.
```

Bad:

```md
# Improve the app

The colors are not great.
```

### `usual-labels`

An issue **must** have the labels of this table that fit:

| Label              | Use it for                                                                      |
| ------------------ | ------------------------------------------------------------------------------- |
| `bug`              | Something that does not work                                                    |
| `accessibility`    | A barrier for people with disabilities                                          |
| `documentation`    | Documentation that is wrong or incomplete                                       |
| `enhancement`      | A new feature or an improvement                                                 |
| `question`         | An issue that needs more information before the work                            |
| `good first issue` | A good start for someone who is new to the project                              |
| `help wanted`      | Work that the maintainers would like to give away                               |
| `blocked`          | Work that waits for something [outside our issues](planning.md#outside-blocker) |

**Why:** people find the work that they can do, and the same label means the same thing in every project.

Good: `documentation` and `good first issue`, on a page with a broken link.

Bad: a new label `docs-problem`, next to `documentation`.

### `plan-with-sub-issues`

Work with more than one step **must** have one issue for each step, and a plan issue that has them as its sub-issues, in the order of the work. [Planning](planning.md) has the rules for the steps that wait for others, and for work in several repositories.

**Why:** the plan shows at once what is done and what is left, and GitHub updates it when an issue is closed.

Good:

```sh
gh issue create --parent 14 --title "Add the theme colors"
```

Bad: a list of steps in the text of the plan, with boxes that someone has to tick.

### `claim-first`

Before you start an issue, you **must** say in a comment that you are working on it, and when you expect to finish. A maintainer then assigns it to you.

**Why:** other people choose something else, and know when to ask.

Good:

```md
I'll work on this over the weekend.
```

Bad: a finished pull request for an issue that someone else was working on too.

### `no-claimed-issue`

You **must not** start an issue that someone else has claimed. After two weeks without news, ask them. If they do not answer within a week, ask a maintainer.

**Why:** people do not lose the work that they already did.

Good:

```md
Are you still working on this? I'd like to help.
```

Bad: a pull request for an issue that was assigned to someone else yesterday.

### `one-at-a-time`

You **must** finish one issue before you start the next: commit, push, and open its pull request.

**Why:** work that stays on one computer is lost to everyone else, and half-finished steps are hard to continue.

Good: the pull request of #12 is open, and then #13 starts.

Bad: #12, #13 and #14 are all half done, and nothing is pushed.

### `new-work-new-issue`

Other work that you find along the way **must** go in its own issue. If the goal of the plan needs it, make it a sub-issue of the plan.

**Why:** the current work stays small, and the discovery is not forgotten.

Good: a bug in the menu, found during the work on the theme, becomes #15.

Bad: the pull request of the theme also fixes the menu.

### `say-when-you-stop`

If you stop before the end, you **must** say so in a comment, with what is done and what is left, and push what is useful.

**Why:** someone else can take over, without asking and without starting again.

Good:

```md
I have to stop here. The colors are on `feat/14-dark-theme`, and the switch is missing.
```

Bad: an issue that stays assigned for months, without a word.

### `closed-by-merge`

The merge of the pull request **must** close the issue. Close an issue by hand only when the work will not be done, and say why.

**Why:** a closed issue then means that the change is on `main`.

Good: the pull request has `Closes #12`, and GitHub closes the issue when it is merged.

Bad: the issue is closed by hand while the pull request is still open.

## Exceptions

Issues that a tool manages, such as the dashboard of Renovate, do not follow these rules.
