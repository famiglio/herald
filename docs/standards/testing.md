---
summary: Tests check what the code does, and give the same result alone, in any order and on every computer, so that people trust them.
---

# Testing

Tests tell us whether a change breaks something that people rely on. They help only if everyone trusts them: a failed test means a real problem, and passed tests mean that the code works.

These rules are for every test, in any language. The examples use [Vitest](https://vitest.dev/). A standard about one kind of code adds its own rules, such as [Scripts](scripts.md#test-next-to-script).

## Rules

### `tested-behavior`

New or changed behavior **must** come with a test, in the same pull request.

**Why:** the next change cannot break it without anyone noticing.

Good: a pull request adds `--ignore` to a script, with a test that ignores a folder.

Bad: "I will add the tests later."

### `tested-fixes`

A bug fix **must** come with a test that fails without the fix.

**Why:** the test proves that the fix works, and the same bug cannot come back.

Good: a test with an empty list fails, then the fix makes it pass.

Bad: a fix without a test, or with a test that passed before it too.

### `tested-edge-cases`

The tests **must** cover the errors and the unusual input too: nothing, too much, and the wrong kind of value.

**Why:** most bugs are there, and not in the normal case.

Good:

```ts
it('reads a port', () => {
  expect(parsePort('3000')).toBe(3000);
});

it.each(['', '0', '65536', 'http'])('refuses "%s"', (text) => {
  expect(() => parsePort(text)).toThrow('PORT must be');
});
```

Bad:

```ts
it('reads a port', () => {
  expect(parsePort('3000')).toBe(3000);
});
```

### `test-the-result`

A test **must** check the result that callers get, and not how the code produces it.

**Why:** the code can then change inside, and the test fails only when something is really broken.

Good:

```ts
expect(sortNames(['Grace', 'Ada'])).toEqual(['Ada', 'Grace']);
```

Bad:

```ts
const compare = vi.spyOn(String.prototype, 'localeCompare');
sortNames(['Grace', 'Ada']);
expect(compare).toHaveBeenCalled();
```

### `clear-test-names`

The name of a test **must** say what the code does, and in which case.

**Why:** when a test fails, its name says what is broken.

Good:

```ts
it('refuses a port above 65535', () => {
  // ...
});
```

Bad:

```ts
it('works', () => {
  // ...
});
```

### `independent-tests`

Each test **must** pass alone and in any order. It creates its own data, and undoes what it changes.

**Why:** one broken test does not break the others, and people can run only the one that they need.

Good:

```ts
beforeEach(() => {
  cart = createCart();
});

it('adds a product', () => {
  cart.add('tea');
  expect(cart.size).toBe(1);
});
```

Bad:

```ts
const cart = createCart();

it('adds a product', () => {
  cart.add('tea');
  expect(cart.size).toBe(1);
});

it('removes a product', () => {
  cart.remove('tea'); // needs the test above
  expect(cart.size).toBe(0);
});
```

### `real-code-first`

A test **must** run the real code, and replace only what cannot run in a test, such as a service of someone else.

**Why:** a test full of replacements checks the replacements, and not the code.

Good: the test writes a real file, and replaces only the answer of the payment service.

Bad: the test replaces the functions that read, parse and save the file, and checks that they were called.

### `no-real-services`

A test **must not** call a service on the internet, or use a real account.

**Why:** the test would fail when the service is down, and could change real data.

Good:

```ts
const releases = [{ lts: 'Lithium', version: 'v26.15.0' }];
expect(findLatest(releases)).toBe('26.15.0');
```

Bad:

```ts
const response = await fetch('https://nodejs.org/dist/index.json');
expect(findLatest(await response.json())).toBe('26.15.0');
```

### `same-result-always`

A test **must** give the same result every time. Set the date, the time zone and the random values that it depends on.

**Why:** a test that fails by chance is soon ignored, even when it finds a real bug.

Good:

```ts
vi.useFakeTimers({ now: new Date('2026-01-31T12:00:00Z') });
expect(nextMonth()).toBe('2026-02');
```

Bad:

```ts
expect(nextMonth()).toBe('2026-02'); // true only in January 2026
```

### `temporary-files`

A test **must** write its files in a temporary folder of the system, and delete them at the end.

**Why:** a test that fails must not change or leave files in the repository.

Good:

```ts
const root = mkdtempSync(path.join(tmpdir(), 'sync-node-version-'));
```

Bad:

```ts
const root = process.cwd();
```

### `no-weakened-tests`

You **must not** delete a test, or make it check less, only to make it pass. Change it only when the expected behavior has changed.

**Why:** the failure is the reason why the test exists.

Good: the test shows that empty names are accepted, so the code is fixed.

Bad:

```diff
- expect(result).toEqual(['Ada', 'Grace']);
+ expect(result).toBeDefined();
```

### `explained-skips`

A skipped test **must** have a comment that says why, with a link to the issue that will turn it on again.

**Why:** without a reason, nobody dares to turn it on or to delete it.

Good:

```ts
// Fails on Windows: https://github.com/famiglio/rede/issues/42
it.skip('keeps the line endings', () => {
  // ...
});
```

Bad:

```ts
it.skip('keeps the line endings', () => {
  // ...
});
```

## Exceptions

- Text, types and configuration files without logic do not need tests.
- A separate group of tests may call a real service, with a test account, to check that it still answers as expected. It must not block a pull request.
