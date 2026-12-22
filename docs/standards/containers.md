---
summary: Container images are small, repeatable and without secrets, and run without special rights, so that they are safe to run anywhere.
---

# Containers

An image has everything that a program needs to run, and nothing else. These rules are for every `Dockerfile`. The examples use Node.js.

## Rules

### `small-final-image`

The final image **must** have only what the program needs to run. Build in an earlier stage, and copy the result.

**Why:** a smaller image starts faster, and has fewer things that can be attacked.

Good:

```dockerfile
FROM node:26-slim@sha256:<digest> AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY src ./src
RUN npm run build

FROM node:26-slim@sha256:<digest>
WORKDIR /app
COPY --from=builder --chown=node:node /app/dist ./dist
USER node
CMD ["node", "dist/index.js"]
```

Bad: one stage, with the source, the tests and the compiler in the final image.

### `pinned-base-image`

The base image **must** have a version and a digest.

**Why:** the content of a tag can change, and then the same `Dockerfile` gives another image.

Good:

```dockerfile
FROM node:26-slim@sha256:<digest>
```

Bad:

```dockerfile
FROM node:latest
```

### `cached-dependencies`

The `Dockerfile` **must** install the dependencies before it copies the source, from the lock file.

**Why:** Docker then installs them again only when they change.

Good:

```dockerfile
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY src ./src
```

Bad:

```dockerfile
COPY . .
RUN pnpm install
```

### `strict-dockerignore`

`.dockerignore` **must** list at least `.git`, `node_modules`, the build output, `.env` and `.env.*`.

**Why:** `COPY . .` takes everything that is not listed, secrets included.

Good:

```text
.env
.env.*
.git
coverage
dist
node_modules
```

Bad: no `.dockerignore`, and `.env` ends up in the image.

### `normal-user`

The program **must** run as a normal user, and not as `root`.

**Why:** an attacker who enters the program can then do much less.

Good:

```dockerfile
COPY --chown=node:node dist ./dist
USER node
```

Bad: a `Dockerfile` without `USER`, which runs as `root`.

### `no-secrets-in-image`

A secret **must not** be in `ENV`, in `ARG`, or in a copied file. Give it when the container starts, or with a secret mount during the build.

**Why:** everyone who has the image can read all its layers.

Good:

```dockerfile
RUN --mount=type=secret,id=npm_token,env=NPM_TOKEN \
  pnpm install
```

Bad:

```dockerfile
ARG NPM_TOKEN
ENV API_TOKEN=abc123
```

### `direct-start-command`

`CMD` **must** be a list, which starts the program without a shell.

**Why:** the program gets the signal to stop, and can finish its work before it ends.

Good:

```dockerfile
CMD ["node", "dist/index.js"]
```

Bad:

```dockerfile
CMD npm start
```

## Exceptions

An image for development that nobody publishes does not need `small-final-image`.
