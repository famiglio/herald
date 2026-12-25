# AGENTS.md

## What this is

Herald is a small service that gives a GitHub Actions workflow a short-lived
token of the `famiglio-herald` GitHub App, for its own repository only. The
workflow proves who it is with its GitHub OIDC token, so the private key of
the app never leaves the service.

It is for the Famiglio repositories, and for other accounts that we allow.

The service runs on Vercel at `https://herald-virid.vercel.app`.
`api/token.ts` is the Vercel Function that answers `POST /token`, and
`public/` is the static page at `/`, with no JavaScript. `.env.example` lists
the settings, `docs/deploy.md` has the steps of the deploy, and
`docs/use-herald.md` is the guide for people who install the app.
The plan is in the GitHub issues of `famiglio/herald`.

## Commands

- Install: `pnpm install`
- Check the lint and the format: `pnpm lint+fmt:check`
- Fix the lint and the format: `pnpm lint+fmt:fix`
- Check the types: `pnpm lint:types`
- Run the tests: `pnpm test`
- Check the spelling: `pnpm lint:spelling`
- Check the commit messages of the branch: `pnpm lint:commit`
- Check the configs of the tools: `pnpm validate:configs`
- Write a commit message with a prompt: `pnpm commit`

## Standards

Read the standard that covers your work. If `docs/standards/` also has a
`<standard>.local.md` file, read it too: it has the changes of this project,
and wins. Do not edit the copies in `docs/standards/`.

- [Accessibility](docs/standards/accessibility.md), from rede 0.39.0
- [AI agents](docs/standards/ai-agents.md), from rede 0.39.0
- [Branch protection](docs/standards/branch-protection.md), from rede 0.39.0
- [Code structure](docs/standards/code-structure.md), from rede 0.39.0
- [Commit messages](docs/standards/commit-messages.md), from rede 0.39.0
- [Containers](docs/standards/containers.md), from rede 0.39.0
- [Dependencies](docs/standards/dependencies.md), from rede 0.39.0
- [Development environment](docs/standards/development-environment.md), from rede 0.39.0
- [Documentation](docs/standards/documentation.md), from rede 0.39.0
- [Error handling](docs/standards/error-handling.md), from rede 0.39.0
- [File names](docs/standards/filenames.md), from rede 0.39.0
- [Git commits](docs/standards/git-commits.md), from rede 0.39.0
- [Go](docs/standards/go.md), from rede 0.39.0
- [Input validation](docs/standards/input-validation.md), from rede 0.39.0
- [JavaScript](docs/standards/javascript.md), from rede 0.39.0
- [Logging](docs/standards/logging.md), from rede 0.39.0
- [Monorepos](docs/standards/monorepos.md), from rede 0.39.0
- [Node.js](docs/standards/nodejs.md), from rede 0.39.0
- [package.json](docs/standards/packagejson.md), from rede 0.39.0
- [Planning](docs/standards/planning.md), from rede 0.39.0
- [Pull requests](docs/standards/pull-requests.md), from rede 0.39.0
- [Python](docs/standards/python.md), from rede 0.39.0
- [Quality checks](docs/standards/quality-checks.md), from rede 0.39.0
- [Releases](docs/standards/releases.md), from rede 0.39.0
- [Repository](docs/standards/repository.md), from rede 0.39.0
- [Runtime configuration](docs/standards/runtime-configuration.md), from rede 0.39.0
- [Rust](docs/standards/rust.md), from rede 0.39.0
- [Scripts](docs/standards/scripts.md), from rede 0.39.0
- [Secrets](docs/standards/secrets.md), from rede 0.39.0
- [Skills](docs/standards/skills.md), from rede 0.39.0
- [Testing](docs/standards/testing.md), from rede 0.39.0
- [TypeScript](docs/standards/typescript.md), from rede 0.39.0
- [Vulnerabilities](docs/standards/vulnerabilities.md), from rede 0.39.0
- [Work on an issue](docs/standards/work-on-issue.md), from rede 0.39.0
- [Workflows](docs/standards/workflows.md), from rede 0.39.0

## Rules for this repository

- Never read, print, ask for or store the private key of the app. You need
  only the name of its secret: `RELEASE_APP_PRIVATE_KEY`.
  ([Secrets](docs/standards/secrets.md))
- Never merge, publish, create a tag, start a release, or change a GitHub
  setting, secret, environment or ruleset, unless a person asks for that
  action. ([AI agents](docs/standards/ai-agents.md#person-decides))
- Work on a branch, and open a draft pull request for each change.
