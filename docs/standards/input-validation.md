---
summary: Data from outside is checked once, where it enters, so that the rest of the code can trust it.
---

# Input validation

Data from outside can be wrong, or sent by an attacker. That is everything that the program did not create: requests, forms, webhooks, answers of other services, environment variables, and the files of users.

We check it once, where it enters. After that, the code can trust it.

## Rules

### `checked-input`

Data from outside **must** be checked while the program runs, before the code uses it. A TypeScript type is not a check.

**Why:** types disappear before the program runs, so they stop nothing.

Good:

```ts
import { z } from 'zod';

const User = z.strictObject({ name: z.string().max(100) });

const user = User.parse(await request.json());
```

Bad:

```ts
const user = (await request.json()) as User;
```

### `no-unknown-fields`

Requests and configuration files **must not** have fields that we do not know. Refuse them, with the name of the field.

**Why:** a typing mistake is found at once, and nobody can set a field that is not for them, such as `isAdmin`.

Good:

```ts
const User = z.strictObject({ name: z.string() });
```

Bad:

```ts
await database.users.update(id, request.body);
```

### `limited-size`

Every input **must** have a limit: the length of texts and lists, the size of files, and the number of results in a page.

**Why:** one huge request can stop the server for everyone.

Good:

```ts
const Search = z.strictObject({
  limit: z.number().int().min(1).max(100),
  query: z.string().max(200),
});
```

Bad:

```ts
const limit = Number(url.searchParams.get('limit'));
```

### `safe-paths`

A path from outside **must** stay inside the folder that it is for. Check the complete path, after solving `..` and links.

**Why:** `../../etc/passwd` is a path too.

Good:

```ts
const root = realpathSync('uploads');
const file = realpathSync(path.join(root, name));
if (!file.startsWith(root + path.sep)) throw new Error('Wrong path.');
```

Bad:

```ts
readFileSync(path.join('uploads', name));
```

### `separate-query-values`

A database query **must** receive the values apart from its text.

**Why:** the database can then never run a value as a command.

Good:

```ts
await database.query('SELECT * FROM users WHERE email = $1', [email]);
```

Bad:

```ts
await database.query(`SELECT * FROM users WHERE email = '${email}'`);
```

### `no-shell-commands`

A value from outside **must not** go into the text of a shell command. Run the program directly, with a list of arguments.

**Why:** a name such as `a.txt; rm -rf ~` would run the second command.

Good:

```ts
execFile('gzip', ['--', name]);
```

Bad:

```ts
exec(`gzip ${name}`);
```

### `signed-webhooks`

The signature of a webhook **must** be checked on the original bytes, before reading the content, with a comparison that always takes the same time.

**Why:** anyone can send a request to a public address.

Good:

```ts
const expected = createHmac('sha256', secret).update(rawBody).digest();
const isValid =
  signature.length === expected.length && timingSafeEqual(signature, expected);
```

Bad:

```ts
const event = JSON.parse(rawBody);
if (event.signature !== secret) return;
```

## Exceptions

Files of the project itself, such as `package.json`, are written by us. A script can read them without a schema.
