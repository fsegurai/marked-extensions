---
label: Code
description: VitePress-style fenced code blocks with titles, line numbers, line highlights, diff, focus, magic comments and code-group tabs.
order: 3
tags: [ "extensions", "code" ]
keywords: [ "fence meta", "line numbers", "magic comments", "code group", "attachCode", "prism" ]
badge: New
badgeColor: green
---

# Code

`@fsegurai/marked-extended-code` (new in 18.1.0) reads VitePress, Expressive Code and Docusaurus fence meta and
`[!code …]` magic comments. Its output is classes only (`<figure>`, `<figcaption>`, `<pre>`, `<code>`), so it has
**no `unsafeHtml` option**. Fences without meta or markers fall back to the previous `code` renderer unchanged.

## Install

```bash
npm install @fsegurai/marked-extended-code marked
```

## Usage

```js
import { Marked } from 'marked';
import markedExtendedCode, { attachCode } from '@fsegurai/marked-extended-code';
import '@fsegurai/marked-extended-code/styles/code.css';

container.innerHTML = new Marked().use(markedExtendedCode()).parse(source);
const dispose = attachCode(container); // line classes and code-group tabs
```

## Fence meta

```text
lang[:line-numbers[=N]|:no-line-numbers] [{1,4-6}] [[title]] [title="…"]
  [ins={…}] [del={…}] [mark={…}] [highlight={…}] [focus={…}]
  [warning={…}] [error={…}] [info={…}]
  [showLineNumbers[=N|=false]] [startLineNumber=N] [other key=value / flags]
```

| Syntax | Meaning |
|--------|---------|
| `ts{1,4-6}` or `ts {1,4-6}` | Highlight lines 1 and 4 to 6. |
| `ts:line-numbers`, `ts:line-numbers=5` | Line numbers, optionally starting at 5. |
| `ts:no-line-numbers` | No line numbers (overrides `defaultLineNumbers`). |
| `ts [app.ts]`, `title="app.ts"` | Title. |
| `ins={1-2} del={4} mark={3}` | Inserted, deleted and marked lines. |
| `focus={2} warning={3} error={4} info={5}` | Focused, warning, error and info lines. |
| `showLineNumbers=5`, `startLineNumber=5`, `showLineNumbers=false` | Docusaurus / Expressive Code line numbers. |
| `frame="terminal" wrap` | Unknown pairs and flags, kept in `token.meta.attrs` and `token.meta.flags`. |

Rules: the language is the first word before `:`, `{`, `[` or whitespace. Ranges are 1-based, relative to the block
as written, merged and sorted. Malformed meta never throws. Caps: lines above 9999 are invalid, at most 32 ranges per
category, the first 2000 characters of the info string, start numbers up to 99999.

## Magic comments

| Marker | Category |
|--------|----------|
| `[!code highlight]`, `[!code hl]` | highlight |
| `[!code focus]` | focus |
| `[!code ++]`, `[!code --]` | ins, del |
| `[!code warning]`, `[!code error]`, `[!code info]` | warning, error, info |

````markdown
```ts
const a = 1; // [!code highlight]
// [!code focus:2]
const b = 2;
const c = 3;
const old = 0; // [!code --]
const now = 1; // [!code ++]
```
````

- Recognized only inside a comment (`//`, `#`, `--`, `;`, `/* */`, `<!-- -->`). Case-insensitive.
- `:n` names `n` lines. A marker alone on its line applies from the line below.
- Markers are stripped (`stripMarkers`), and empty lines left behind are removed. `[[!code hl]]` renders a literal
  `[!code hl]` (`escapeMarkers`).

## Code groups

````markdown
::: code-group
```sh [npm]
npm install @fsegurai/marked-extended-code
```
```sh [yarn]
yarn add @fsegurai/marked-extended-code
```
:::
````

Each block's `[label]` (or `title="…"`, then the language, then `Tab <n>`) becomes a tab. The body may hold only
fenced blocks; a malformed group renders as plain Markdown. Turn the syntax off with `codeGroups: false`. The
`Tab` fallback is `labels.tab`.

## Options

`markedExtendedCode(options?: CodeOptions)`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `className` | `string` | `''` | Extra class next to `mx-code` on the outer element. |
| `defaultLineNumbers` | `boolean` | `false` | Line numbers on every handled fence unless the meta turns them off. |
| `magicComments` | `boolean` | `true` | Recognize `[!code …]` markers. |
| `stripMarkers` | `boolean` | `true` | Remove markers and lines left empty. |
| `escapeMarkers` | `boolean` | `true` | `[[!code …]]` renders as literal text. |
| `emitDataAttributes` | `boolean` | `false` | Also emit Prism's `line-numbers`, `data-start`, `data-line`, `data-line-offset` (unsanitized pages). |
| `passthrough` | `string[]` | `['mermaid']` | Languages always left to the next `code` renderer. |
| `customizeToken` | `(token: CodeToken) => void \| null` | `null` | Called after `token.meta` is set. |
| `codeGroups` | `boolean` | `true` | Recognize `::: code-group` blocks. |
| `languageTitle` | `boolean \| (lang: string) => string \| undefined` | `false` | Title a fence that has a language and no title: the language, or the display name a function returns (since 18.2.0). |
| `header` | `boolean` | `false` | One `.mx-code-header` row (title, language with diff counts, empty `.mx-code-actions` slot) on every fenced block (since 18.2.0). |
| `groupLabel` | `(label: string, lang: string) => string` | `null` | Display text of a code-group tab; the written label stays in `data-label` (since 18.2.0). |
| `labels` | `Partial<CodeLabels>` | `defaultCodeLabels` | User-visible strings, shallow-merged and HTML-escaped. |

`labels` keys:

| Key | Default | Used for |
|-----|---------|----------|
| `tab` | `'Tab'` | Label of a group tab with no `[label]`, title or language, followed by its number (`Tab 2`). |

## Rendered HTML

````markdown
```ts:line-numbers=5 [app.ts] {1,3-4}
const a = 1;
const b = 2; // [!code ++]
```
````

```html
<figure class="mx-code">
  <figcaption class="mx-code-title">app.ts</figcaption>
  <pre class="mx-code-pre mx-code--line-numbers mx-code-start-5 mx-code-highlight-1_2c3-4 mx-code-ins-2 mx-code--has-highlighted mx-code--has-diff"><code class="language-ts">…</code></pre>
</figure>
```

Without a title, `<pre>` is the outer element and carries `mx-code <className>`. Range tokens use the core class-token
encoding (`,` becomes `_2c`). Code groups render an ARIA tablist (`div.mx-code-group`, `span.mx-code-tab[role=tab]`,
`div.mx-code-panel[role=tabpanel]`) with the first tab selected (`mx-is-active`) and the other panels `hidden`.

## Header row, language titles and diff counts

Three opt-in options (all off by default; with them off the output is byte-identical to 18.1) give an app one header
row per block, with a slot for its own buttons.

| Goal | Option | Result |
|------|--------|--------|
| Title a language-only fence | `languageTitle: true` or `(lang) => 'TypeScript'` | `<figcaption class="mx-code-title">` with the language (as written, or the display name). A function returning `undefined` leaves the block untitled. |
| One header row on every block | `header: true` | `<div class="mx-code-header">` instead of the `<figcaption>`, on every fenced block. |
| Display names for group tabs | `groupLabel: (label, lang) => …` | The tab shows the returned text and keeps the written label as `data-label`. |

`languageTitle` never replaces the fence's own title (`[app.ts]`, `title="…"`) or a code-group tab.

```ts
new Marked().use(
  markedExtendedCode({
    header: true,
    languageTitle: (lang) => ({ ts: 'TypeScript', js: 'JavaScript' })[lang],
  }),
);
```

````markdown
```ts [app.ts]
const a = 1; // [!code --]
const b = 2; // [!code ++]
```
````

```html
<figure class="mx-code">
  <div class="mx-code-header" data-added="1" data-removed="1">
    <span class="mx-code-title">app.ts</span>
    <span class="mx-code-lang" data-lang="ts">ts<span class="mx-code-added">+1</span><span class="mx-code-removed">−1</span></span>
    <span class="mx-code-actions"></span>
  </div>
  <pre class="mx-code-pre mx-code-ins-2 mx-code-del-1 mx-code--has-diff"><code class="language-ts">…</code></pre>
</figure>
```

- The title span is always there (empty when there is no title). The language label is always there too: hide it with
  CSS when a title is shown. `data-lang` is left out for a fence without a language.
- `.mx-code-actions` is empty: the app fills it (copy, wrap, format).
- **Diff counts**: a `diff` block (its `+` / `-` lines, without `+++` / `---` file headers) or a block with `ins` /
  `del` lines (`[!code ++]`, `[!code --]`, `ins={…}`) adds `data-added` / `data-removed` on the header and the
  `.mx-code-added` / `.mx-code-removed` spans inside `.mx-code-lang`. Classes only: they take the colours of
  `--mx-code-diff-add-marker` and `--mx-code-diff-remove-marker`.
- `data-*` attributes are stripped by strict sanitizers (Angular's); the classes and the text stay.
- The runtime switches and syncs group tabs by `data-label` when present, so a display name never splits a group.

## Sanitizer notes

The output is classes only (`<figure>`, `<figcaption>`, `<pre>`, `<code>`, spans), so it survives Angular's
`SecurityContext.HTML` and there is **no `unsafeHtml` option**. The line-number start and Prism attributes travel as
class tokens and are applied by `attachCode`. Only `emitDataAttributes: true` adds `data-*`, for unsanitized pages.

## CSS classes

| Class | Element | Set by |
|-------|---------|--------|
| `mx-code` | Outer `<figure>` (with a title) or `<pre>` | Renderer |
| `mx-code-title` | `<figcaption>`, or a `<span>` in the header | Renderer |
| `mx-code-header`, `mx-code-lang`, `mx-code-actions` | Header row, language label, empty slot (with `header`) | Renderer |
| `mx-code-added`, `mx-code-removed` | Diff counts inside `mx-code-lang` | Renderer |
| `mx-code-pre` | `<pre>` | Renderer |
| `mx-code--line-numbers` | `<pre>` with line numbers | Renderer |
| `mx-code--has-highlighted`, `mx-code--has-diff`, `mx-code--has-focused` | `<pre>` with those line categories | Renderer |
| `mx-code-lines` | `<code>` whose lines are wrapped | `attachCode`, `wrapLines` |
| `mx-code-line` | One line `<span>` | `attachCode`, `wrapLines` |
| `mx-code--highlighted`, `--diff`, `--add`, `--remove`, `--focused`, `--warning`, `--error`, `--info` | Line `<span>` | `attachCode`, `wrapLines` |
| `mx-code-group`, `mx-code-tabs`, `mx-code-tab`, `mx-code-panel` | Code group, tablist, tab, panel | Renderer |
| `mx-is-active` | Selected tab and its panel | Renderer, `attachCode` |
| `mx-code-start-<n>`, `mx-code-<category>-<ranges>`, `mx-code-gid-<id>`, `mx-code-tab-<n>`, `mx-code-panel-<n>` | Class tokens | Renderer |

Kept third-party names: `language-<lang>` on `<code>`, Prism's `line-numbers` (added by `attachCode`),
`.line-numbers-rows`, `.line-highlight`, and Shiki's `span.line` (accepted as wrapped lines).

## CSS custom properties

All optional, with fallbacks.

| Area | Properties |
|------|------------|
| Block | `--mx-code-margin`, `--mx-code-border`, `--mx-code-border-width`, `--mx-code-radius` |
| Title | `--mx-code-header-gap`, `--mx-code-title-padding`, `--mx-code-title-font`, `--mx-code-title-font-size`, `--mx-code-title-color`, `--mx-code-title-background` |
| Lines | `--mx-code-line-padding`, `--mx-code-line-highlight`, `--mx-code-line-warning`, `--mx-code-line-error`, `--mx-code-line-info` |
| Line numbers | `--mx-code-line-number-width`, `--mx-code-line-number-gap`, `--mx-code-line-number-color`, `--mx-code-line-offset` (set by `attachCode`) |
| Diff | `--mx-code-diff-gutter`, `--mx-code-diff-add`, `--mx-code-diff-remove`, `--mx-code-diff-remove-opacity`, `--mx-code-diff-remove-user-select`, `--mx-code-diff-add-marker`, `--mx-code-diff-remove-marker`, `--mx-code-diff-marker-left` |
| Focus | `--mx-code-unfocused-opacity`, `--mx-code-unfocused-blur`, `--mx-code-focus-transition` |
| Code groups | `--mx-code-tabs-background`, `--mx-code-tab-padding`, `--mx-code-tab-opacity`, `--mx-code-tab-color`, `--mx-code-tab-active-color`, `--mx-code-tab-active-border` |

## Styling

`@fsegurai/marked-extended-code/styles/code.css` styles titles, line classes, line numbers and group tabs
(`code.scss` also exported). It numbers the wrapped lines itself with the `mx-code-line` CSS counter, so no Prism
plugin or app counter is needed; it steps aside when Prism's line-numbers gutter is present.

## Runtime

`attachCode(root, options?)` returns a `dispose` function. For each `pre.mx-code-pre` it applies, in order: the
line-number start, Prism attributes, `highlight`, then line wrapping.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `dataAttributes` | `boolean` | `true` | Translate class tokens into Prism's `line-numbers`, `data-start`, `data-line`, `data-line-offset`. |
| `prismLineHighlight` | `'set' \| 'skip' \| 'remove'` | `'set'` | Write `data-line`/`data-line-offset`, never write them, or also remove them when another tool set them. `'remove'` removes them again on every `refresh`, also from blocks already processed. |
| `lineClasses` | `boolean` | `true` | Wrap each line in `<span class="mx-code-line …">`. |
| `highlight` | `(code: HTMLElement) => void \| Promise<void>` | `null` | Highlighter run before wrapping, for example `Prism.highlightElement`. |
| `syncByLabel` | `boolean` | `false` | Switching one group switches every group in `root` with the same label. |
| `observe` | `boolean` | `false` | Process replaced content automatically. |

- Line-number start: a block starting at N gets `--mx-code-line-offset: N - 1` on its `<pre>`; `code.css` starts the
  counter there. Sanitizers strip `style`, so the start only travels as `mx-code-start-N` until the runtime applies it.
- `prismLineHighlight: 'skip'` or `'remove'` keeps Prism's `data-line` off blocks when the page uses `data-line` for
  something else (for example scroll sync); `code.css` still marks the lines.
- Event: `marked-extended:code:group-switch` with `detail: { id, index, previousIndex, label, synced }`.
- Disposing removes listeners; wrapped lines and attributes stay in place.

### Helpers

| Export | Signature | Use |
|--------|-----------|-----|
| `parseFenceMeta` | `(info: string) => FenceMeta` | Pure fence-meta parser. |
| `applyMagicComments` | `(code: string, options?: MagicCommentOptions) => MagicCommentResult` | Pure marker parser (`strip`, `escape`). |
| `wrapLines` | `(code: Element, ranges?: LineRanges) => HTMLElement[]` | Wrap lines yourself, after highlighting. Idempotent. |
| `copyText` | `(block: Element, options?: CopyTextOptions) => string` | Text for a copy button; skips deleted lines unless `excludeDeleted: false`. |
| `applyPrismAttributes` | `(pre: Element, prismLineHighlight?) => void` | Apply the Prism attributes to one block. |
| `applyLineNumberStart` | `(pre: Element) => void` | Set `--mx-code-line-offset` on one block. |

Deleted lines are also unselectable in `code.css` (`--mx-code-diff-remove-user-select`, default `none`), so a native
selection copy skips them.

## Exported constants

| Export | Value |
|--------|-------|
| `RANGE_KEYS` | Line categories in output order: `highlight`, `mark`, `ins`, `del`, `focus`, `warning`, `error`, `info`. |
| `LINE_CLASSES` | Line modifier classes per category (for example `ins` → `['mx-code--diff', 'mx-code--add']`). |
| `PRISM_LINE_HIGHLIGHT_MODES` | `['set', 'skip', 'remove']`. |
| `defaultCodeLabels` | `{ tab: 'Tab' }`. |

All are frozen.

## Integration notes

- Register `marked-highlight` (or any `walkTokens` highlighter) **before** this extension so it receives marker-free
  code and the normalized language.
- Indented code blocks and `passthrough` languages are never processed.
- Markers are found by a line-based scan: `"// [!code hl]"` inside a string still counts. Escape it as `[[!code hl]]`.

## New in 18.2.0

`languageTitle`, `header` and `groupLabel`, the `.mx-code-header`, `.mx-code-lang`, `.mx-code-actions`,
`.mx-code-added` and `.mx-code-removed` classes and the `--mx-code-header-gap` custom property are additive. With the
options off, the output is byte-identical to 18.1.

## New in 18.1.0

`@fsegurai/marked-extended-code` is a new package in 18.1.0, so there is nothing to migrate. Its markup follows the
`mx-` class convention (`className` defaults to `''`; style `mx-code`), `code.css` numbers lines itself (the start
line is applied by `attachCode` through `--mx-code-line-offset`), and the `prismLineHighlight` runtime option
(`'set'`, `'skip'` or `'remove'`) avoids the `data-line` clash with Prism.

## Next step

- [Examples: syntax highlighting with Prism](../examples/prism-highlighting.md)
