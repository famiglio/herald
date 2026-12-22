# 0001: Give tokens through a service

- **Status:** Accepted
- **Date:** 2026-12-22
- **Issue:** [#2](https://github.com/famiglio/herald/issues/2)

## Context

The `famiglio-herald` GitHub App opens the version pull requests and creates
the tags of the Famiglio repositories: cantrips, rites, rede and spellbook.
Today each of them keeps the private key of the app, as the secret
`RELEASE_APP_PRIVATE_KEY` in its `release` environment, and its workflow makes
its own token.

Accounts of other people now want to use Herald for their releases. They
cannot get the key: it can make a token for every account where the app is
installed, so one copy in the wrong hands opens the code of all of them.

Without other accounts, no server was needed. With them, the key must stay in
one place that we control, and something must decide who gets a token.

## Decision

We give tokens through a small service, in this repository. The private key
is only in the service.

- A workflow proves who it is with its GitHub OIDC token, and stores no
  secret.
- The service checks the signature and the claims of that token: the
  account, the event, the environment and the branch.
- It gives back an installation token for that one repository only, with
  only `contents: write` and `pull_requests: write`. GitHub ends the token
  after one hour.
- Only accounts on a list of allowed IDs get tokens.
- The service keeps no state. It opens pull requests and creates tags, and
  never approves or merges anything.

The Famiglio repositories use the same service.

The service runs as a Vercel Function. The private key is imported once into
Vercel KMS, by a person, and the function asks KMS to sign the JWT of the app
with it. The key is not an environment variable, and the code never holds it.
An issuer policy lets only the production deployment of this project sign.

## Consequences

- The key leaves the four `release` environments, and is in one place only.
- Other accounts can use Herald without the key.
- We have a service to run and to watch, and we depend on Vercel and its
  KMS.
- Everyone who can deploy to the Vercel project can make the function sign
  tokens as the app. Access to deploy is access to every account, so the
  Vercel team stays small and `main` is protected.
- When it is down, the releases of every account stop.
- If someone steals the key, or can sign with it, every account that
  installed the app is exposed.
- We are responsible for access to the code of other people, so the service
  needs a review by a person, and tests for each check.

## Alternatives

- **Each account makes its own private app:** nothing for us to run, and no
  shared key, but each account has to create, set up and protect its own app.
  It can still use the cantrips actions as they are.
- **Share the key with the other accounts:** not acceptable. Each copy can
  make tokens for every account where the app is installed.
