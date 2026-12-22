---
summary: Everyone can use our interfaces, with a keyboard, a screen reader or low vision, because they follow WCAG 2.2 at level AA.
---

# Accessibility

Many people use the web without a mouse, without seeing the screen, or with difficulty reading small or pale text. Our interfaces work for them too, and follow [WCAG 2.2](https://www.w3.org/TR/WCAG22/) at level AA.

Automatic tools find only a part of the problems. Try each page with the keyboard and with a screen reader too.

## Rules

### `native-elements`

A control **must** be the HTML element made for it, such as `<button>`, `<a href>` or `<input>`. Add ARIA only for what HTML cannot say.

**Why:** the browser already gives it the keyboard, the focus and the name of its role.

Good:

```html
<button type="button">Save</button>
```

Bad:

```html
<div class="button" onclick="save()">Save</div>
```

### `single-main-heading`

A page **must** have one `<h1>`, which names the page.

**Why:** people who use a screen reader jump to `<h1>` to know where they are.

Good:

```html
<h1>Settings</h1>
```

Bad: two `<h1>` elements on the same page, or none.

### `ordered-headings`

Headings **must not** skip a level.

**Why:** people who use a screen reader move from heading to heading, as others scan the page.

Good:

```html
<h1>Settings</h1>
<h2>Theme</h2>
```

Bad:

```html
<h1>Settings</h1>
<h3>Theme</h3>
```

### `main-landmark`

A page **must** put its main content inside `<main>`.

**Why:** people who use a screen reader can jump straight past the navigation to the content.

Good:

```html
<main>
  <h1>Settings</h1>
</main>
```

Bad:

```html
<div class="content">
  <h1>Settings</h1>
</div>
```

### `keyboard-access`

Everything **must** work with the keyboard alone, and the focus must always be easy to see.

**Why:** some people cannot use a mouse, and without a visible focus they do not know where they are.

Good:

```css
:focus-visible {
  outline: 3px solid #1a56db;
}
```

Bad:

```css
:focus {
  outline: none;
}
```

### `dialog-focus`

An open dialog **must** keep the focus inside, close with `Escape`, and then give the focus back to the control that opened it.

**Why:** otherwise the focus goes to the page behind, which the person cannot see.

Good:

```js
dialog.showModal(); // a native <dialog> does all of this
```

Bad: a `<div>` on top of the page, and `Tab` moves through the links behind it.

### `named-controls`

Each input **must** have a `<label>`, and each button with only an icon must have a name.

**Why:** a screen reader reads the name. A placeholder disappears when people start to write.

Good:

```html
<label for="email">Email</label>
<input id="email" type="email" />

<button type="button" aria-label="Close">×</button>
```

Bad:

```html
<input type="email" placeholder="Email" />
```

### `described-images`

An image that says something **must** have an `alt` text that says the same. An image that only decorates must have `alt=""`.

**Why:** people who do not see the image get the same information, and no noise.

Good:

```html
<img src="sales.png" alt="Sales doubled from January to June" />
<img src="wave.svg" alt="" />
```

Bad:

```html
<img src="sales.png" alt="image" />
```

### `enough-contrast`

Text **must** have a contrast of at least 4.5:1 with its background. Large text, icons and the borders of controls need 3:1.

**Why:** pale text is hard to read for many people, and for everyone in the sun.

Good:

```css
color: #595959; /* 7:1 on white */
```

Bad:

```css
color: #aaaaaa; /* 2.3:1 on white */
```

### `not-only-color`

Color **must not** be the only sign of an error or a status. Add a text, and link it to its control.

**Why:** many people do not see the difference between red and green.

Good:

```html
<input
  id="email"
  type="email"
  aria-describedby="email-error"
  aria-invalid="true"
/>
<p id="email-error">Write an address such as ada@example.com.</p>
```

Bad:

```html
<input class="red-border" type="email" />
```

### `less-motion`

Animations that are not necessary **must** stop when the person asks the system for less motion.

**Why:** movement on the screen makes some people sick.

Good:

```css
@media (prefers-reduced-motion: reduce) {
  .banner {
    animation: none;
  }
}
```

Bad: the banner always moves, whatever the settings of the system say.

### `large-targets`

A control **must** be at least 24 by 24 pixels, and 44 by 44 in an interface made for touch.

**Why:** small controls are hard to press for people whose hands shake, and on every phone.

Good:

```css
.icon-button {
  min-height: 44px;
  min-width: 44px;
}
```

Bad:

```css
.icon-button {
  height: 16px;
  width: 16px;
}
```

## Exceptions

Content of another company that we cannot change, such as a map, needs the same information in another form next to it.
