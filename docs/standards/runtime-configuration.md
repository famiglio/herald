---
summary: A program is built once, and reads its settings from the environment when it starts, where it checks them all.
---

# Runtime configuration

Settings are what changes from one environment to another: addresses, ports, limits and secrets. These rules follow the [Twelve-Factor App](https://12factor.net/config). [Secrets](secrets.md) has the rules for the settings that must stay private, and for `.env.example`.

## Rules

### `single-build`

The same build **must** run in every environment. The settings come from environment variables.

**Why:** what we tested is exactly what goes to production.

Good:

```sh
DATABASE_URL=postgresql://staging/app node dist/server.js
```

Bad:

```sh
npm run build:staging
npm run build:production
```

### `no-environment-names`

Code **must not** ask for the name of the environment. Add a setting for each behavior.

**Why:** a new environment then needs no change in the code, and you can try each behavior anywhere.

Good:

```js
if (settings.sendEmails) await sendWelcomeEmail(user);
```

Bad:

```js
if (process.env.NODE_ENV === 'production') await sendWelcomeEmail(user);
```

### `single-settings-module`

Only one module **must** read the environment variables. The other code imports the settings from it.

**Why:** you can see all the settings in one place, and tests can replace them.

Good:

```js
import { settings } from './settings.js';

server.listen(settings.port);
```

Bad:

```js
server.listen(process.env.PORT || 3000);
```

### `checked-at-startup`

The program **must** check all its settings when it starts, and stop if one is missing or wrong. The message says which one and why, without its value if it is a secret.

**Why:** a wrong setting is found at once, and not at night, when the first request needs it.

Good:

```text
PORT must be a whole number from 1 to 65535. Found "http".
DATABASE_URL is missing.
```

Bad:

```text
TypeError: Cannot read properties of undefined (reading 'split')
```

### `no-default-secrets`

A secret **must not** have a default value.

**Why:** the program would start in production with a password that everyone can read in the code.

Good:

```js
const port = readNumber('PORT', 3000);
const token = readRequired('API_TOKEN');
```

Bad:

```js
const token = process.env.API_TOKEN ?? 'dev-token';
```

### `converted-values`

Numbers and yes/no settings **must** be converted to their type in the settings module.

**Why:** every environment variable is a text, and the text `"false"` counts as true.

Good:

```js
const sendEmails = readBoolean('SEND_EMAILS'); // true or false
```

Bad:

```js
if (process.env.SEND_EMAILS) await sendWelcomeEmail(user);
```

## Exceptions

- Frameworks put some public variables in the build, such as `NEXT_PUBLIC_*`. They can follow the framework, and must not be secrets.
- Tools can read `NODE_ENV` themselves, because many libraries expect it.
