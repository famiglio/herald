# Deploy Herald on Vercel

Herald runs as one Vercel Function, `api/token.ts`, and answers `POST /token`.
The private key of the app is in Vercel KMS, and never in the project.

A person does these steps once. An agent can explain them, but must not do
them without a yes for each one.

## 1. Import the key into Vercel KMS

Generate a new private key in the settings of the GitHub App, then:

```sh
cat famiglio-herald.*.private-key.pem | vercel kms import herald --scope dcdavidev --key - --algorithm RS256
rm famiglio-herald.*.private-key.pem
```

Note the ID of the issuer that the command prints. It is not a secret.

## 2. Create the project

Import `famiglio/herald` as a new Vercel project, with no framework. The
production branch is `main`.

## 3. Set the environment variables

Set them for **Production** only. `.env.example` explains each one.

| Name                       | Value                                                                    |
| -------------------------- | ------------------------------------------------------------------------ |
| `HERALD_AUDIENCE`          | The production address, such as `https://herald.example.com`             |
| `HERALD_ALLOWED_OWNER_IDS` | The GitHub IDs of the allowed accounts, such as `363104121` for famiglio |
| `HERALD_KMS_ISSUER_ID`     | The ID of the issuer from step 1                                         |
| `HERALD_APP_CLIENT_ID`     | The client ID of the GitHub App                                          |

## 4. Let only production sign

```sh
vercel kms add-grant dcdavidev --project herald --environment production < issuer-id > --scope
```

Preview deployments get no grant, so they cannot sign with the key.

## 5. Check the deploy

A request without a token must get a 401:

```sh
curl -si -X POST https://herald.example.com/token | head -1
```

## If the key leaks

Revoke it first: delete it in the settings of the GitHub App. Then generate a
new key and import it with `vercel kms import-key <issuer-id>`.
