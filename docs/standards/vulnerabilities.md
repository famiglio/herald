---
summary: People can report a vulnerability in private, get an answer on time, and hear about it in public only when the fix is ready.
---

# Vulnerabilities

A vulnerability is a mistake that lets someone do harm: read private data, run their own code, or use the rights of another person. Whoever finds one needs a private way to tell us, and the people who use the project need the fix before attackers know the problem.

These rules are for the maintainers of every project that other people can use. For a problem in a package that we only use, read [Dependencies](dependencies.md#fast-security-fixes). For a secret that leaked, read [Secrets](secrets.md#revoke-first).

## Rules

### `private-channel`

A project **must** have a private way to report a vulnerability that works. On GitHub, turn on private vulnerability reporting in the settings of the repository.

**Why:** without one, people report it in public, or not at all.

Good: the **Security** tab of the repository has a button to report a vulnerability, and a maintainer gets the report.

Bad: `SECURITY.md` links to the form, but nobody turned it on.

### `complete-security-policy`

`SECURITY.md` **must** say how to report a vulnerability, what is in scope, which versions get fixes, and when to expect an answer.

**Why:** people know whether to report a problem, and what happens after they do.

Good:

```md
## Report a vulnerability

Use the [private form](https://github.com/famiglio/button/security/advisories/new).
We answer within 3 business days.

## Supported versions

Only the latest release gets fixes.

## Scope

In scope: the code of this package.
Out of scope: the websites that use it.
```

Bad:

```md
Please report security problems responsibly.
```

### `answer-on-time`

The maintainers **must** answer each report within the times that `SECURITY.md` promises, also when it is not a vulnerability.

**Why:** people who get no answer publish what they found.

Good:

```md
Thank you for the report. We can reproduce it, and we are working on a fix. We will write again by Friday.
```

Bad: a report that stays without an answer for a month, because nobody was sure about it.

### `private-fix`

You **must** prepare the fix in private, such as in the temporary private fork of the GitHub advisory. Nothing public says what the problem is before the fixed version is out: no issue, branch, commit or pull request.

**Why:** an attacker who reads the fix knows the problem, and nobody can update yet.

Good: the fix is written and reviewed in the private fork, then merged and released on the same day.

Bad:

```sh
git push origin fix/token-leak-in-login
```

### `published-advisory`

After the release of the fix, you **must** publish an advisory. It says which versions have the problem, which one fixes it, and what people have to do. It names the person who reported it, unless they do not want that.

**Why:** tools such as Dependabot read it, and tell people to update.

Good:

```md
Versions from 2.0.0 to 2.3.1 write the token of the user to the log.
Update to 2.3.2, then replace the tokens that were logged.
Reported by Ada.
```

Bad: the changelog says "small fixes", and nobody knows that the update is urgent.

## Exceptions

- A private fix does not follow the rules about public issues, branches and draft pull requests in [Work on an issue](work-on-issue.md) and [Pull requests](pull-requests.md). It still needs its test and its review.
- If attackers already use a vulnerability, or it is already public, tell people at once how to protect themselves, before the fix is ready.
- A project that publishes no versions, such as a website, does not need an advisory. If the problem exposed the data of people, tell those people.
