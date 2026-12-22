---
summary: Errors keep their cause, are handled or passed on, and tell people what to do, so that problems are found quickly.
---

# Error handling

Every program fails at some point. What matters is that the failure is visible, that its cause is not lost, and that the message helps the person who reads it.

The rules about responses are for every HTTP API.

## Rules

### `error-objects`

JavaScript and TypeScript code **must** throw an `Error`, or a class that extends it.

**Why:** only these have a stack, which says where the problem started.

Good:

```js
throw new Error('The port must be a number.');
```

Bad:

```js
throw 'bad port';
```

### `helpful-messages`

The message of an error **must** say what went wrong, with the value or the file, and what to do when we know it, without printing a secret value: see [Secrets](secrets.md#no-printed-secrets).

**Why:** the person who reads it can fix the problem without reading the code.

Good:

```text
theme.json: "color" must be a text, such as "#ff0000". Found 12.
```

Bad:

```text
Invalid configuration
```

### `no-hidden-errors`

A `catch` **must not** hide an error. If you expect one and can ignore it, check that it is that one, and say why in a comment. Throw all the others again.

**Why:** a hidden error comes back later, in another place, where nobody understands it.

Good:

```js
try {
  return readFileSync(file, 'utf8');
} catch (error) {
  // Without a settings file, we use the default values.
  if (error.code === 'ENOENT') return '{}';
  throw error;
}
```

Bad:

```js
try {
  return readFileSync(file, 'utf8');
} catch {
  return '{}';
}
```

### `kept-cause`

An error that replaces another one **must** keep the original error as its cause: `cause` in JavaScript and TypeScript, `%w` in [Go](go.md#wrapped-errors), or a source in [Rust](rust.md#kept-error-sources).

**Why:** the new message helps people, and the old one helps to find the bug.

Good:

```js
throw new Error(`Could not read ${file}.`, { cause: error });
```

Bad:

```js
throw new Error(`Could not read ${file}.`);
```

### `single-report`

An error **must** be logged only once, where it is handled.

**Why:** five copies of one error look like five problems.

Good: the function throws, and only the handler of the request logs it.

Bad: every function logs the error, and throws it again.

### `failed-exit-code`

A command that fails **must** write the message to `stderr`, and end with an exit code that is not 0.

**Why:** other programs, and CI, see only the exit code.

Good:

```js
console.error(error.message);
process.exitCode = 1;
```

Bad:

```js
console.log('Something went wrong');
```

### `matching-status`

An API **must** answer an error with the HTTP status that fits it, and never with `200`.

| Status | Use it when                                              |
| ------ | -------------------------------------------------------- |
| `400`  | The request cannot be read                               |
| `401`  | The user is not signed in                                |
| `403`  | The user is not allowed to do this                       |
| `404`  | It does not exist, or we do not want to say that it does |
| `409`  | It conflicts with what is there now                      |
| `422`  | The data can be read, but is not valid                   |
| `429`  | There are too many requests. Add `Retry-After`           |
| `500`  | Something failed in the server                           |

**Why:** browsers, caches and other programs decide from the status.

Good:

```http
HTTP/1.1 409 Conflict
```

Bad:

```http
HTTP/1.1 200 OK
Content-Type: application/json

{ "success": false }
```

### `problem-details`

The errors of a JSON API **must** use Problem Details, from [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457), with `type`, `title` and `status`.

**Why:** a client can read every error in the same way.

Good:

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{
  "type": "https://example.com/problems/email-taken",
  "title": "This email address is already in use",
  "status": 409
}
```

Bad:

```json
{ "err": "email!!" }
```

### `no-internal-details`

A response **must not** show the inside of the server: stacks, SQL, or the paths of files. Log them, and answer with an ID that leads to the log.

**Why:** they help an attacker, and not the user.

Good:

```json
{ "title": "Something went wrong", "status": 500, "traceId": "4bf92f35" }
```

Bad:

```json
{ "error": "duplicate key in table users_private, /srv/app/db.js:42" }
```

## Exceptions

An API that follows another published format, such as GraphQL, uses the errors of that format instead of `matching-status` and `problem-details`.
