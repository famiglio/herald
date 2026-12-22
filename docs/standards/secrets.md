---
summary: Secrets stay out of Git, logs and browsers, and one that leaks is replaced at once, so that a mistake does little damage.
---

# Secrets

A secret is anything that gives access: a password, a token, a private key, or an address with a password inside. Once other people can read it, it is not a secret anymore, and only a new one fixes that.

## Rules

### `no-secrets-in-git`

You **must not** commit a secret. The code reads it from the environment.

**Why:** Git keeps it in every copy of the repository, even after you delete it.

Good:

```js
const token = process.env.API_TOKEN;
```

Bad:

```js
const token = 'the-real-token';
```

### `ignored-secret-files`

`.gitignore` **must** list the files that usually hold secrets, and let `.env.example` through.

**Why:** nobody can then commit them by mistake with `git add .`.

Good:

```gitignore
.env
.env.*
!.env.example
*.pem
*.key
```

Bad: a `.gitignore` with only `.env`, which lets `.env.production` through.

### `env-example`

A project that reads environment variables **must** have an `.env.example` with all of them, with empty or fake values. Change it together with the code.

**Why:** a new person knows what to set, without asking for the secrets of someone else.

Good:

```sh
# The address of the local database.
DATABASE_URL=postgresql://user:password@localhost:5432/app
# Ask for your own token at https://example.com/tokens.
API_TOKEN=
```

Bad: the code reads `API_TOKEN`, and only an error in production says so.

### `encrypted-env-files`

An `.env` file with secrets **must** be encrypted with [dotenvx](https://dotenvx.com/), every value of it, before you commit it. Never commit `.env.keys`, which has the private keys.

**Why:** one value in plain text is a leak, and the private keys open all the others.

Good:

```sh
dotenvx encrypt -f .env.production
# Check that every value starts with "encrypted:", then stage the file
# (use -f when .gitignore ignores .env.*, or allow !.env.production there).
git add -f .env.production
```

Bad:

```sh
git add .env.production .env.keys
```

### `blocked-pushes`

Secret scanning and push protection **must** be on in the settings of the repository, if its GitHub plan has them.

**Why:** GitHub stops many known kinds of secrets before they arrive, when it is still easy to fix.

Good: a push with a token is refused, and the author removes it from the commit.

Bad: the token is found weeks later, by someone else.

### `no-printed-secrets`

You **must not** print a secret where the text is kept: logs, error messages, CI output, or a chat with an AI agent.

**Why:** these texts are copied, and kept for months, where many people can read them.

Good:

```js
console.log('API_TOKEN is set:', Boolean(process.env.API_TOKEN));
```

Bad:

```js
console.log(process.env);
```

### `no-secrets-in-browser`

A secret **must not** be in a variable that reaches the browser, such as `NEXT_PUBLIC_*`, `VITE_*` or `PUBLIC_*`.

**Why:** every visitor downloads the code of the page, and can read it.

Good: the page asks the server, and only the server has `PAYMENT_SECRET`.

Bad:

```sh
NEXT_PUBLIC_PAYMENT_SECRET=
```

### `separate-environments`

Development, staging and production **must** have different secrets.

**Why:** a leak from the computer of one person does not open production.

Good: each environment has its own password for its own database.

Bad: everyone develops with the password of the production database.

### `short-lived-credentials`

A CI workflow **must** sign in with OIDC when the service supports it, and not with a stored key.

**Why:** the credentials expire in minutes, so there is nothing to steal later.

Good:

```yaml
permissions:
  contents: read
  id-token: write # npm trusts this workflow
```

Bad:

```yaml
env:
  NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

### `revoke-first`

When a secret leaks, you **must** revoke it and create a new one at once, before any cleanup. A secret has leaked when it was pushed, logged, or sent to the wrong place, even for a minute.

**Why:** someone may already have it, and deleting the commit does not take it back.

Good: revoke the token, put the new one in place, look for strange use, and then clean up.

Bad: delete the commit, force-push, and keep the same token.

## Exceptions

- Fake values in tests and examples are fine, if their text says that they are fake.
- Some keys are public by design, such as the public key of dotenvx or the publishable key of a payment service. They can be in Git and in the browser.
