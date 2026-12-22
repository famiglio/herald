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

Planned. This repository has no code yet, and the service does not run. The
plan is in the [issues](https://github.com/famiglio/herald/issues).

## Set up

There is nothing to install yet. [Contributing](CONTRIBUTING.md) will have the
setup guide when the project has code.

## License

[MIT](LICENSE)
