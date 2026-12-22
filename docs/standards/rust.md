---
summary: Rust projects pin their toolchain, pass Clippy without warnings, and return errors instead of stopping the program.
---

# Rust

These rules are for every Rust project. The compiler already finds most mistakes, and these rules cover what it leaves to us.

## Rules

### `pinned-toolchain`

`rust-toolchain.toml` **must** have the exact version that the team uses, with `rustfmt` and `clippy`. `rust-version` in `Cargo.toml` must say the oldest one that the code supports.

**Why:** a new version of Clippy brings new warnings, and they must not appear by surprise.

Good:

```toml
[toolchain]
channel = '1.92.0'
components = ['rustfmt', 'clippy']
```

Bad:

```toml
[toolchain]
channel = 'stable'
```

### `locked-build`

`Cargo.lock` **must** be in Git, also for a library, and CI must build with `--locked`.

**Why:** CI tests the versions that people use.

Good:

```sh
cargo test --locked
```

Bad:

```gitignore
Cargo.lock
```

### `formatted-code`

Every file **must** have the format of `rustfmt`.

**Why:** nobody has to discuss it, and diffs show only real changes.

Good:

```sh
cargo fmt --check
```

Bad: each person uses the settings of their editor.

### `no-clippy-warnings`

Clippy **must** pass without warnings, on all the code and all the features.

**Why:** a long list of old warnings hides the new one that matters.

Good:

```sh
cargo clippy --all-targets --all-features --locked -- -D warnings
```

Bad:

```sh
cargo clippy
```

### `explained-lint-exceptions`

A lint **must** be turned off only with `#[expect]`, with its name and a `reason`.

**Why:** the compiler says when the exception is not needed anymore.

Good:

```rust
#[expect(clippy::too_many_arguments, reason = "It has the same arguments as the C function.")]
```

Bad:

```rust
#![allow(clippy::all)]
```

### `checked-crates`

CI **must** check the crates with [cargo-deny](https://embarkstudios.github.io/cargo-deny/), for vulnerabilities, licenses and sources.

**Why:** a crate can bring many others that nobody chose.

Good:

```sh
cargo deny check
```

Bad: nobody looks at the crates after they are added.

### `no-unwrap`

The code of a library **must not** call `unwrap()` or `expect()` on something that can fail. Return a `Result`.

**Why:** the library would stop the whole program of someone else.

Good:

```rust
let text = fs::read_to_string(path)?;
```

Bad:

```rust
let text = fs::read_to_string(path).unwrap();
```

### `kept-error-sources`

An error that replaces another one **must** keep it as its source, such as with `thiserror` in a library, and `anyhow` in a program.

**Why:** the new message helps people, and the old one helps to find the bug.

Good:

```rust
let text = fs::read_to_string(path)
    .with_context(|| format!("could not read {}", path.display()))?;
```

Bad:

```rust
let text = fs::read_to_string(path).map_err(|_| anyhow!("failed"))?;
```

### `explained-unsafe`

An `unsafe` block **must** have a `// SAFETY:` comment that says why it is correct. A crate that needs none must forbid `unsafe`.

**Why:** the compiler cannot check it, so a person has to.

Good:

```rust
// SAFETY: `index` is smaller than `len`, as the check above says.
let value = unsafe { values.get_unchecked(index) };
```

Bad:

```rust
let value = unsafe { values.get_unchecked(index) };
```

## Exceptions

Tests and examples can use `unwrap()` and `expect()`.
