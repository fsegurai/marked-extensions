---
label: What's New in 18.2.0
description: The highlights of 18.2.0, an additive minor release, a header row and diff counts for code blocks, a public numbering and checkbox API for lists, and comments as data with a live thread view.
order: 1
tags: [ "release-notes", "overview" ]
keywords: [ "what's new", "code header", "languageTitle", "listTypeOf", "createThreadView", "comment records", "thread" ]
---

# What's New in 18.2.0

> **18.2.0 is an additive minor release.** Every new option is off by default, the new comment API is a separate entry
> point, and the output of every existing option is unchanged. There is nothing to migrate from 18.1.x. Coming from
> 18.0.x? Read [Migrating to 18.1](../guides/migration-18.1.md) first.

All 20 packages ship as 18.2.0 with the `marked ^18` peer. The 18.2 line is for apps that build their own UI on top of
the packages: they get a place for their buttons in code blocks, public list numbering, and a ready-made data model
for comments.

## Code: a header row, language titles and diff counts

Three opt-in options of [`code`](../extensions/code.md) give every block one header row with an empty slot for your
own buttons (copy, wrap, format):

```js
import { Marked } from 'marked';
import markedExtendedCode from '@fsegurai/marked-extended-code';

new Marked().use(
  markedExtendedCode({
    header: true,                                                        // <div class="mx-code-header">
    languageTitle: (lang) => ({ ts: 'TypeScript', js: 'JavaScript' })[lang], // title a language-only fence
    groupLabel: (label, lang) => label.toUpperCase(),                    // tab text; data-label keeps the original
  }),
);
```

With `header`, a diff block exposes its counts as `data-added` / `data-removed` and as `.mx-code-added` /
`.mx-code-removed` spans. With the options off, the output is byte-identical to 18.1.

## Lists: a public numbering and checkbox API

[`lists`](../extensions/lists.md) exports the pieces its own renderer is built on, for hosts that keep their own item
renderer:

```js
import { listTypeOf, renderList, valueAttribute, withCheckboxTokens } from '@fsegurai/marked-extended-lists';

listTypeOf(token);                 // { type: 'a', start: 3 } for "c. one", null for a bullet list
renderList(token, renderItem);     // <ol type="a" start="3">…</ol>
valueAttribute(item);              // ' value="3"' when the number skips
withCheckboxTokens(list);          // task items get Marked's `checkbox` token
```

## Comments as data

[`comments`](../extensions/comments.md#comment-records-and-the-thread-view) renders and drives threads from records
(data in your own store), not only from typed Markdown. The API lives in
`@fsegurai/marked-extended-comments/thread`, and the bundle exposes it as `@fsegurai/marked-extended-bundle/thread`, so
the plugin's consumers do not load it.

```js
import { createThreadView, renderThreadRecords } from '@fsegurai/marked-extended-comments/thread';
import '@fsegurai/marked-extended-comments/styles/comments.css';
import '@fsegurai/marked-extended-comments/styles/thread.css';

const view = createThreadView(container, {
  records,                                                    // CommentRecord[]
  renderBody: (markdown) => sanitize(marked.parse(markdown)), // you own Markdown and sanitizing
  permissions: (record) => ({ reply: true, edit: record.author === me, resolve: true }),
});

container.addEventListener('marked-extended:comments:action', async (event) => {
  await store.apply(event.detail);  // the view never mutates data
  view.update(store.all());         // keyed update: focus and scroll stay
});

const html = renderThreadRecords(records); // the same markup as a string, without a DOM
```

- **Records**: `CommentRecord` (`id`, `body`, `author`, `createdAt`, `editedAt`, `deletedAt`, `threadId`, `replyTo`,
  `resolvedBy`, `quote`, `detached` and the plugin's vocabulary), `isCommentRecord` and `normalizeRecords`.
- **Actions**: reply, edit, delete, resolve, reopen and re-attach, with a built-in composer (Ctrl/Cmd+Enter posts,
  Escape cancels) or your own through `renderComposer`.
- **Look**: `thread.css`, an `unstyled` mode, and a `--mx-comments-*` custom property for every colour, spacing, radius,
  font size, border and duration.
- **Labels and dates**: new optional label keys and a `formatDate` option.
- **Markdown round trip**: `parseCommentRecords` and `toCommentsMarkdown`.

`CommentsLabels` keeps its 18.1.0 keys: the new ones are optional, so an 18.1.0 labels object still type-checks. One
CSS detail: `--mx-comments-transition` is no longer declared on `:root` (it would override the new
`--mx-comments-duration`); setting it still replaces the whole transition shorthand.

## Tooling

`bun run check:ssr-imports` now also probes subpath entries such as `/thread`, so a subpath that touches the DOM on
import fails the check.

## Next steps

- Full list: [18.2.0 release notes](18.2.0.md)
- Upgrading from 18.0.x: [Migrating to 18.1](../guides/migration-18.1.md)
