---
summary: Services write logs that tools can search, with the same fields everywhere and no private data, so that we can find out what happened.
---

# Logging

When something goes wrong in production, the logs are often all that we have. These rules are for services, which write for tools. A command that people run writes plain text for them instead.

## Rules

### `single-logger`

A service **must** write all its logs with one logger, and not with `console.log`.

**Why:** the format, the level and the hidden fields are set in one place.

Good:

```ts
import { logger } from './logger.ts';

logger.info('server started');
```

Bad:

```ts
console.log('server started');
```

### `json-lines`

Each log **must** be one JSON object on one line of `stdout`.

**Why:** tools can read it without guessing, and the server decides where to store it.

Good:

```text
{"level":"info","message":"server started","service":"orders","time":"2026-01-31T10:15:00.000Z"}
```

Bad:

```text
[10:15] server started!!
```

### `shared-fields`

Each log **must** have `time` in UTC, `level`, `message` and `service`, and `trace_id` when it belongs to a request. Every service uses the same names.

**Why:** one search finds the whole way of a request through all the services.

Good:

```text
{"level":"info","message":"order created","service":"orders","time":"2026-01-31T10:15:00.000Z","trace_id":"4bf92f35"}
```

Bad:

```json
{ "msg": "order created", "when": "today", "app": "orders" }
```

### `static-message`

The message **must** always be the same text. Put the values in fields.

**Why:** you can count and find all the logs of one kind.

Good:

```ts
logger.info({ orderId }, 'order created');
```

Bad:

```ts
logger.info(`order ${orderId} created`);
```

### `matching-level`

The level **must** match what happened:

| Level   | Use it for                                  |
| ------- | ------------------------------------------- |
| `debug` | Details that help to find a bug             |
| `info`  | Something important that went well          |
| `warn`  | A problem that the service solved by itself |
| `error` | Something that failed                       |
| `fatal` | A problem that stops the service            |

**Why:** people get an alarm for `error`. With false alarms, they stop looking.

Good:

```ts
logger.warn({ attempt: 2 }, 'payment service did not answer, trying again');
```

Bad:

```ts
logger.error('user typed a wrong password');
```

### `whole-errors`

An error **must** be logged as an object, with its type, message, stack and cause.

**Why:** the message alone does not say where the problem is.

Good:

```ts
logger.error({ err: error, orderId }, 'order failed');
```

Bad:

```ts
logger.error(error.message);
```

### `hidden-private-data`

The logger **must** remove passwords, tokens, cookies and personal data, with its own settings, listing paths for every sensitive field the service handles.

**Why:** nobody has to remember it for each log. Logs are copied and kept for months.

Good:

```ts
const logger = pino({
  redact: [
    'req.headers.authorization',
    'req.headers.cookie',
    '*.password',
    '*.token',
    '*.email',
  ],
});
```

Bad:

```ts
logger.info({ headers: request.headers }, 'request received');
```

### `no-large-logs`

A log **must not** hold a whole request, a whole answer or a long list.

**Why:** it costs money, slows the service, and often has private data inside.

Good:

```ts
logger.info({ count: users.length }, 'users imported');
```

Bad:

```ts
logger.info({ users }, 'users imported');
```
