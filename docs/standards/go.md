---
summary: Go projects use the standard tools and layout, return every error with its context, and can be stopped at any time.
---

# Go

These rules are for every Go project. Go already decides a lot, such as the format and the place of the tests, and we follow it.

## Rules

### `supported-go-version`

The `go` line of `go.mod` **must** say the oldest version that the code supports.

**Why:** people know whether they can use the module, before they get a strange error.

Good:

```text
module github.com/famiglio/example

go 1.25.0
```

Bad: the line says `1.21`, and the code uses a function of `1.25`.

### `tidy-modules`

`go.mod` and `go.sum` **must** be in Git, and `go mod tidy` must leave them as they are.

**Why:** everyone gets the same modules, and none that the code does not use.

Good:

```sh
go mod tidy -diff
go mod verify
```

Bad: a module stays in `go.mod` months after its last import.

### `clear-packages`

Each command **must** be in `cmd/<name>/`, and the code that others must not import in `internal/`. A package must not be called `util`, `common` or `helpers`.

**Why:** the name of a package is part of every call, and `util.Parse` says nothing.

Good:

```text
cmd/server/main.go
internal/config/config.go
```

Bad:

```text
pkg/utils/utils.go
```

### `formatted-code`

Every file **must** have the format of `gofmt`.

**Why:** almost all Go code has it, so nobody has to discuss it.

Good:

```sh
gofmt -l . # prints nothing
```

Bad: each person uses the settings of their editor.

### `explained-lint-exceptions`

`go vet` and [golangci-lint](https://golangci-lint.run/) **must** pass. A `//nolint` must name the linter, and say why.

**Why:** the compiler accepts many mistakes that these tools find.

Good:

```go
hash := md5.Sum(data) //nolint:gosec // Only the name of a cache file, not a secret.
```

Bad:

```go
hash := md5.Sum(data) //nolint
```

### `race-tests`

The tests **must** run with the race detector in CI.

**Why:** two goroutines that change the same value fail only sometimes, and the detector finds them.

Good:

```sh
go test -race ./...
```

Bad:

```sh
go test ./...
```

### `reachable-vulnerabilities`

CI **must** run `govulncheck`.

**Why:** it reports only the vulnerabilities in code that the project really calls.

Good:

```sh
govulncheck ./...
```

Bad: nobody looks at the modules after they are added.

### `wrapped-errors`

An error that goes up **must** say what the code was doing, and keep the original with `%w`. Compare errors with `errors.Is` and `errors.As`.

**Why:** the message then shows the whole way to the problem, and the code can still recognize it.

Good:

```go
if err != nil {
	return fmt.Errorf("read the settings %s: %w", path, err)
}
```

Bad:

```go
if err != nil {
	return errors.New("failed: " + err.Error())
}
```

### `no-ignored-errors`

You **must not** ignore an error with `_`, unless a comment says why it does not matter.

**Why:** the program goes on with empty data, and fails later in another place.

Good:

```go
data, err := os.ReadFile(path)
```

Bad:

```go
data, _ := os.ReadFile(path)
```

### `context-first`

A function that waits for something, such as the network or a file, **must** take a `context.Context` as its first parameter.

**Why:** the caller can stop it when nobody needs the result anymore.

Good:

```go
func FindUser(ctx context.Context, id string) (*User, error)
```

Bad:

```go
func FindUser(id string) (*User, error)
```
