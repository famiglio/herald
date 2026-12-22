# Herald

![famiglio/herald: a glowing neon bird that blows a golden trumpet, next to the name herald and the words "Short-lived release tokens for GitHub Actions, without sharing the key."](assets/banner.png)

Herald gives a GitHub Actions workflow a token of the `famiglio-herald` GitHub
App, for its own repository only. The workflow proves who it is with its GitHub
OIDC token. It needs no stored secret, and the private key of the app stays in
the service.

Herald is for the Famiglio repositories, and for other accounts that we allow.
It opens version pull requests and creates tags. It never approves or merges
anything: a person does that.

## Status

In progress. The project has its tools and tests, and the service does not
run yet. The
plan is in the [issues](https://github.com/famiglio/herald/issues).

## Set up

1. Install Node.js, in the version of `.nvmrc`, and pnpm, in the version of
   `packageManager` in `package.json`.
2. Run `pnpm install`.
3. Run `pnpm lint+fmt:check`, `pnpm lint:spelling`, `pnpm lint:types` and
   `pnpm test`. They end
   without errors.

[Contributing](CONTRIBUTING.md) lists every script.

## License

[MIT](LICENSE)
