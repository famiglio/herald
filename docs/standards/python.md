---
summary: Python projects use uv, Ruff, mypy and pytest with strict settings, so that everyone gets the same versions and the same checks.
---

# Python

These rules are for every Python project. One tool does each job: [uv](https://docs.astral.sh/uv/) for the project, [Ruff](https://docs.astral.sh/ruff/) for lint and format, [mypy](https://mypy.readthedocs.io/) for the types, and [pytest](https://docs.pytest.org/) for the tests.

## Rules

### `uv-only`

A project **must** be managed with uv, and not also with pip, Poetry or `requirements.txt`.

**Why:** with two tools, two lists of packages soon disagree.

Good:

```text
pyproject.toml
uv.lock
```

Bad:

```text
pyproject.toml
requirements.txt
uv.lock
```

### `pinned-python`

`.python-version` **must** have the version that the team uses, and `requires-python` the oldest one that the code supports.

**Why:** everyone runs the same Python, and users know if theirs is enough.

Good:

```toml
[project]
requires-python = '>=3.13'
```

Bad: the code needs Python 3.13, and nothing says so.

### `locked-install`

`uv.lock` **must** be in Git, and CI must install exactly what it says.

**Why:** CI tests the versions that people use.

Good:

```sh
uv sync --locked
```

Bad:

```sh
pip install -r requirements.txt
```

### `changes-with-uv`

Dependencies **must** be added and removed with `uv add` and `uv remove`.

**Why:** uv changes `pyproject.toml` and `uv.lock` together.

Good:

```sh
uv add httpx
```

Bad: someone edits `uv.lock` by hand.

### `release-delay`

uv **must** wait some days before it installs a new version.

**Why:** most harmful versions are found and removed soon.

Good:

```toml
[tool.uv]
exclude-newer = '3 days'
```

Bad: a package that was published ten minutes ago runs on every computer.

### `pinned-git-sources`

A dependency from Git **must** point to a full commit SHA.

**Why:** a branch can have other code tomorrow.

Good:

```toml
[tool.uv.sources]
example = { git = 'https://github.com/famiglio/example', rev = '0f06c34d1c1a9b1f3a5c7e9d2b4f6a8c0e1d3f5b' }
```

Bad:

```toml
[tool.uv.sources]
example = { git = 'https://github.com/famiglio/example', branch = 'main' }
```

### `ruff-only`

Ruff **must** do both the lint and the format. Do not add Black, isort or Flake8.

**Why:** two formatters change the same file back and forth.

Good:

```sh
uv run ruff check
uv run ruff format --check
```

Bad:

```sh
black . && isort . && ruff check
```

### `chosen-lint-rules`

The groups of Ruff rules **must** be listed by name, and never be `ALL`.

**Why:** with `ALL`, an update of Ruff adds new rules, and the checks fail without any change of ours.

Good:

```toml
[tool.ruff.lint]
select = ['E', 'W', 'F', 'I', 'B', 'UP', 'SIM', 'PGH', 'RUF']
```

Bad:

```toml
[tool.ruff.lint]
select = ['ALL']
```

### `explained-noqa`

A `# noqa` **must** name the rule, and say why.

**Why:** otherwise it also hides the next problem on the same line.

Good:

```python
import readline  # noqa: F401 - The import makes input() keep a history.
```

Bad:

```python
import readline  # noqa
```

### `strict-types`

mypy **must** check the types in strict mode.

**Why:** a function without types is not checked at all in the normal mode.

Good:

```toml
[tool.mypy]
strict = true
```

Bad: mypy runs, and skips half of the functions.

### `strict-tests`

pytest **must** run in strict mode, with the tests in `tests/`, in files named `test_*.py`.

**Why:** a typing mistake in a marker then fails, and does not skip the test in silence.

Good:

```toml
[tool.pytest]
strict = true
testpaths = ['tests']
```

Native `[tool.pytest]` requires pytest 9 or later. On pytest 8, use `[tool.pytest.ini_options]` with `addopts = ['--strict-markers', '--strict-config']` instead.

Bad:

```python
@pytest.mark.skpi
def test_total() -> None: ...
```

## Exceptions

A Node.js project that needs only one Python tool does not need a Python project for it.
