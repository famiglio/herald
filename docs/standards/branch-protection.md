---
summary: The default branch accepts only reviewed pull requests with passed checks, so that it always works.
---

# Branch protection

Everyone starts from the default branch, so it must always work. GitHub can enforce this with a [ruleset](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets), and then nobody has to remember the rules.

## Rules

### `single-ruleset`

The default branch **must** have one ruleset, and no classic branch protection next to it.

**Why:** with two sets of rules, nobody knows which one blocked the merge.

Good: one ruleset called "Protect the default branch".

Bad: a ruleset, and an old branch protection that still requires a deleted check.

### `no-force-push`

The ruleset **must** forbid deleting the default branch, and force-pushing to it.

**Why:** the history of everyone depends on it.

Good:

```json
{ "rules": [{ "type": "deletion" }, { "type": "non_fast_forward" }] }
```

Bad: the branch is protected only by an agreement in the team.

### `pull-requests-only`

The ruleset **must** accept changes only from pull requests, merged with squash.

**Why:** every change has its checks, and becomes one clear commit.

Good:

```json
{
  "type": "pull_request",
  "parameters": { "allowed_merge_methods": ["squash"] }
}
```

Bad: people push small fixes directly to `main`.

### `required-checks`

The ruleset **must** require the checks that run on every pull request.

**Why:** a change that fails cannot reach the others.

Good:

```json
{ "context": "Code quality", "integration_id": 15368 }
```

Bad: the checks run, but a pull request can be merged when they fail.

### `no-partial-checks`

The ruleset **must not** require a check that runs only on some pull requests, such as a workflow with `paths`.

**Why:** the other pull requests wait for it forever.

Good: the workflow always starts, and skips the work that is not needed.

Bad: a required check that starts only when `docs/` changes.

### `required-review`

When more than one person maintains the project, the ruleset **must** require the approval of another person.

**Why:** two people find more problems than one.

Good:

```json
{ "required_approving_review_count": 1 }
```

Bad: three maintainers, who all merge their own work without a review.

### `limited-bypass`

Only administrators **must** be able to bypass the ruleset, and only for an emergency.

**Why:** an exception that everyone can use is not a rule.

Good: an administrator merges the fix for a site that is down, while GitHub Actions does not work.

Bad: the whole team can bypass the checks.

### `ruleset-in-git`

The ruleset **must** be in a file of the repository, such as `.github/rulesets/protect-default-branch.json`, and be the same on GitHub. An administrator applies each change after the review.

**Why:** changes to the protection get a review, like changes to the code.

Good: a pull request changes the file, and then an administrator applies it.

Bad: someone changes a setting on the website, and nobody else knows.

### `ruleset-before-job`

Before you rename or delete a required job, you **must** remove its name from the ruleset file, get that change reviewed and applied on GitHub, and add the new name in the same way after the workflow merges.

**Why:** otherwise every pull request waits for a job that no longer exists, or GitHub drifts from the file in Git.

Good: a reviewed pull request removes "Lint" from the ruleset file and an administrator applies it, the workflow changes to "Code quality", and a second reviewed pull request adds "Code quality" to the ruleset file and is applied.

Bad: the workflow changes first, and nobody can merge.

## Exceptions

GitHub offers rulesets on private repositories only with some plans. Without them, the rules are still valid, but people have to follow them by hand.
