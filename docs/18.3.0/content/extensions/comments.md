---
label: Comments
description: Inline and block review comments with author, type, status, priority, threading, visibility filters, labels and locale-aware dates.
order: 4
tags: [ "extensions", "comments" ]
keywords: [ "annotations", "review notes", "threads", "replyTo", "attachComments" ]
---

# Comments

`@fsegurai/marked-extended-comments` adds inline comments (`:::comment{…}…:::`) and fenced `comments` blocks with
metadata, threads (`replyTo`) and parse-time filters.

## Install

```bash
npm install @fsegurai/marked-extended-comments marked
```

## Usage

```js
import { marked } from 'marked';
import markedExtendedComments, { attachComments } from '@fsegurai/marked-extended-comments';
import '@fsegurai/marked-extended-comments/styles/comments.css';

marked.use(markedExtendedComments());
container.innerHTML = marked.parse(markdown);
const dispose = attachComments(container); // optional: data-* restoration and reply links
```

## Syntax

### Inline

```markdown
This is :::comment{author="Alice" type="question"}important text::: to review.
```

Properties go inside `{…}` as `key="value"` pairs.

### Block

````markdown
```comments
author: Team Lead
date: 2026-02-17
type: review
status: open
priority: high
tags: milestone,urgent
id: review-1
---
Block content with full **Markdown**.
```

```comments
author: Alice
replyTo: review-1
---
A reply, grouped under its parent.
```
````

| Key | Allowed values | Description |
|-----|----------------|-------------|
| `author` | text | Author name. |
| `date` | text | Date shown in the metadata. A date-only value (`2026-02-17`) keeps its calendar date in every time zone. |
| `type` | `note`, `question`, `suggestion`, `issue`, `internal`, `review`, `todo` | Comment type (default `defaultType`). |
| `visibility` | `public`, `private`, `dev-only`, `editors-only` | Visibility (default `defaultVisibility`). |
| `status` | `open`, `resolved`, `archived` | Status. Resolved comments are hidden unless `showResolvedComments`. |
| `priority` | `low`, `medium`, `high` | Priority. |
| `tags` | comma-separated | Tags. |
| `id` | text | Stable id; otherwise a content hash with `prefixId`. |
| `replyTo` | an id | Parent comment for threading. |
| `class` | classes | Extra classes (block only). |
| `data-*` | text | Custom data values (block only); restored by the runtime only when allowed. |

Values outside the allowed lists are clamped. Unknown keys are ignored.

## Options

`markedExtendedComments(options?: CommentsOptions)` (`CommentOptions` is a deprecated alias).

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `className` | `string` | `'mx-comments'` | Root class; parts and modifiers follow it. |
| `prefixId` | `string` | `'comment'` | Prefix of generated ids. |
| `showComments` | `boolean` | `true` | Render comments at all. |
| `enableInlineComments` | `boolean` | `true` | Parse inline comments. |
| `enableBlockComments` | `boolean` | `true` | Parse block comments. |
| `showMetadata` | `boolean` | `true` | Show author, date, status… |
| `showResolvedComments` | `boolean` | `false` | Render resolved comments. |
| `defaultType` | `CommentType` | `'note'` | Type when none is given. |
| `defaultVisibility` | `CommentVisibility` | `'public'` | Visibility when none is given. |
| `visibilityFilter` | `CommentVisibility[]` | `[]` | Only render these visibilities. |
| `typeFilter` | `CommentType[]` | `[]` | Only render these types. |
| `inlineTemplate` | `string` | built-in | Custom inline template (supports `{tokenClasses}`). |
| `blockTemplate` | `string` | built-in | Custom block template (supports `{tokenClasses}`). |
| `customizeToken` | `(token) => void` | none | Mutates each comment token. |
| `onVisibilityChange` | `(commentId, visible) => void` | none | Parse-time callback, once per comment and parse. |
| `onStatusChange` | `(commentId, status) => void` | none | Parse-time callback for comments with a status. |
| `labels` | `Partial<CommentsLabels> \| () => Partial<CommentsLabels>` | `defaultCommentsLabels` | User-visible strings, shallow-merged and HTML-escaped. A function is read at each parse. |
| `locale` | `string` | `'en-US'` | Locale of the metadata dates. |
| `timeZone` | `string` | host time zone | IANA zone of date-time values; date-only values always keep their calendar date. |
| `unsafeHtml` | `boolean` | `false` | Emit the 18.0 markup (`id`, `data-comment-*`, inline `<svg>`). |

`labels` keys:

| Key | Default | Used for |
|-----|---------|----------|
| `author` | `'Author:'` | Metadata and tooltip label before the author. |
| `date` | `'Date:'` | Metadata and tooltip label before the date. |
| `tags` | `'Tags:'` | Metadata label before the tags. |
| `priority` | `'Priority:'` | Metadata label before the priority. |
| `inReplyTo` | `'↩ In reply to'` | Reply link text, before the parent's name. |
| `possessiveSuffix` | `"'s"` | Appended to the parent's author in the reply link (`Alice's Note`). |
| `commentBy` | `'Comment by'` | Block `aria-label` before the author. |
| `comment` | `'comment'` | Anonymous block `aria-label` (`Note comment`) and a typeless parent. |
| `inlineComment` | `'Comment'` | Inline `aria-label` prefix (`Comment: <text>`). |
| `note`, `question`, `suggestion`, `issue`, `internal`, `review`, `todo` | `'Note'`, `'Question'`, `'Suggestion'`, `'Issue'`, `'Internal'`, `'Review'`, `'To Do'` | Type labels. |

## Comment records and the thread view

*New in 18.2.0.* Render and drive comment threads from **data** (records in your own store), not only from typed
Markdown. Everything here lives in a separate entry, `@fsegurai/marked-extended-comments/thread` (the bundle exposes
the same API as `@fsegurai/marked-extended-bundle/thread`), so the plugin's consumers do not load it. The plugin, its
options and its output are unchanged.

```ts
import { createThreadView } from '@fsegurai/marked-extended-comments/thread';
import '@fsegurai/marked-extended-comments/styles/comments.css';
import '@fsegurai/marked-extended-comments/styles/comments-theme.css'; // optional: the package's cards
import '@fsegurai/marked-extended-comments/styles/thread.css';

const view = createThreadView(container, {
  records,                                      // CommentRecord[], oldest first
  renderBody: (markdown) => sanitize(marked.parse(markdown)),
  permissions: (record) => ({ reply: true, edit: record.author === me, resolve: true }),
});

container.addEventListener('marked-extended:comments:action', async (event) => {
  const { action, commentId, threadId, body } = event.detail;
  await store.apply(action, { commentId, threadId, body }); // your storage, your rules
  view.update(store.all());                                 // the view never mutates data
});
```

Nothing to render on the server? `renderThreadRecords(records, options)` returns the same markup as a string, with no
DOM.

### Entry points

| Export | Purpose |
|--------|---------|
| `renderThreadRecords(records, options?)` | Threads as a string: the plugin's markup and class tokens, nothing a strict sanitizer removes, no DOM. |
| `createThreadView(container, options?)` | Live view: `{ update(records, options?), dispose() }`. Needs a DOM; importing it does not. |
| `isCommentRecord(value)`, `normalizeRecords(input)` | Validate or clean untrusted records. |
| `parseCommentRecords(markdown)`, `toCommentsMarkdown(records)` | Typed syntax to records and back (import and export as plain Markdown). |

### The record

| Field | Meaning |
|-------|---------|
| `id` (required) | Your id, used as given (no prefix). |
| `body` | Markdown, rendered by your `renderBody`. Empty for a tombstone. |
| `author` | A display name, or `{ name, deviceId? }`. |
| `createdAt`, `editedAt`, `deletedAt` | ISO times. `date` is an alias of `createdAt`. `editedAt` shows the edited mark; `deletedAt` makes a tombstone ("Comment deleted") that keeps its place. |
| `threadId`, `replyTo` | Thread grouping. Without `threadId`, a thread is the `replyTo` chain; comments sharing a `threadId` without `replyTo` nest under the thread's first comment. |
| `type`, `visibility`, `status`, `priority`, `tags` | The plugin's vocabulary. An unknown `type` reads as `note`. |
| `resolvedBy`, `resolvedAt`, `quote`, `detached` | Thread state, on the thread's first comment, or in `threads: { [threadId]: { status, resolvedBy, resolvedAt, quote, detached } }`. `detached` shows the "text is no longer there" notice with the `quote`. |

Unknown fields are ignored. A `replyTo` cycle renders every member once, on its own. Storage, anchors and permissions
stay with your app.

### The view

| Option | Default | Purpose |
|--------|---------|---------|
| `records` | `[]` | What to show. `update(records)` replaces it. |
| `renderBody(markdown, record)` | escaped text | Markdown to HTML. **You sanitize before returning**: the result is assigned to `innerHTML` as is. |
| `permissions(record)` | no buttons | `{ reply, edit, delete, resolve, reattach }`. The package never decides who may act. |
| `renderComposer(slot, context)` | built-in composer | Your own reply and edit box. |
| `getDraft({ commentId, threadId, mode })` | none | Initial text of a reply. |
| `labels`, `formatDate(iso)`, `locale`, `timeZone` | English, locale short date | Every visible string and date. `update(records, { labels })` follows a language change. |
| `showResolvedComments` | `false` | Show resolved threads. |
| `unstyled` | `false` | Turns off the look of the **view** (`thread.css`) only; structure and behaviour stay. |
| `headingLevel` | `3` | Heading element of each thread. |
| `draftDelay` | `300` | Milliseconds the `draft` event waits. |

Events, dispatched on `container` (bubbling, cancelable):

| Event | Detail |
|-------|--------|
| `marked-extended:comments:action` | `{ action, commentId, threadId, body?, mode? }`. `action` is `reply`, `edit`, `delete`, `resolve`, `reopen`, `reattach`, then `submit` and `cancel` from a composer. |
| `marked-extended:comments:draft` | `{ commentId, threadId, mode, body }`, debounced typing. |

- `preventDefault()` on `reply` or `edit` keeps the built-in composer closed (you open your own). On `submit` it keeps
  the composer open (you refused the text).
- `update` changes only what differs: unchanged elements stay the same nodes, so focus, an open composer and its text,
  the scroll position and anything you drew on a body stay.
- Drafts are yours: the view reports typing and starts from `getDraft`; it stores nothing.

The built-in composer is a textarea with **Post** and **Cancel**; Ctrl/Cmd+Enter posts, Escape cancels, and an empty
text cannot be posted. To use your own editor:

```ts
createThreadView(container, {
  renderComposer(slot, { mode, initialValue, submit, cancel, draft, labels }) {
    const editor = mountEditor(slot, { initialValue, onChange: draft });
    editor.onSubmit(submit);
    editor.onCancel(cancel);
    return () => editor.destroy(); // optional cleanup, run when the composer closes
  },
});
```

### Labels, dates and accessibility

New label keys (`ThreadLabels`, all optional in `CommentsLabels`): `reply`, `edit`, `delete`, `resolve`, `reopen`,
`reattach`, `post`, `cancel`, `edited`, `deleted`, `resolvedBy`, `orphaned`, `composerPlaceholder`, `replyLabel` and
`editLabel`. Dates go through `formatDate(iso) => string`, with a locale-aware default.

Each thread is an `article` labelled by a heading (the quote, else the first comment); comments are a list; every
button has an accessible name (`Reply (Ana)`); a polite live region announces new replies, resolved and reopened threads
and edits; focus moves to the composer on reply and back to the button on cancel or post.

### Theming the view

| Need | How |
|------|-----|
| Keep the cards | Import `comments.css`, `comments-theme.css` and `thread.css`. |
| Map your tokens | Set the `--mx-comments-*` properties: every colour, spacing, radius, font size, border and duration has one, with today's value as the default. |
| Own the whole look | Do not import `comments-theme.css`, create the view with `unstyled: true` (it only switches off `thread.css`) and style the stable classes (`mx-comments-view`, `-view-thread`, `-view-heading`, `-actions`, `-action`, `-composer`, `-quote`, `-orphaned`, `-edited`, `-deleted`, `-resolved-by`). |
| No animation | Set `--mx-comments-duration: 0s` from your own reduced-motion setting; the package decides nothing about `prefers-reduced-motion`. |
| High contrast | `--mx-comments-border-width`, `--mx-comments-focus-ring-width`, `--mx-comments-focus-ring-color`. |

### Syntax and records

`parseCommentRecords` reads fenced `comments` blocks (body = the block's Markdown) and inline `:::comment{...}text:::`
(`text` becomes `quote`, empty body). `toCommentsMarkdown` writes them back; fields the syntax has no key for travel as
`data-*` front matter. Defaults (`note`, `public`, `open`) are left out in both directions, front matter values are one
line, and a body that contains a fence gets a longer one.

### Host-owned chrome (18.3.0)

An app that keeps its own thread card (a header, a footer with its own buttons, avatars, post-processed bodies) can
keep it while `createThreadView` keeps the structure, the diffing, the composer and the comment actions. Every option
is optional and off by default: without them the markup and the behaviour are exactly those of 18.2.0.

| Option | What it does |
|---|---|
| `threadAttributes(thread)` | Attributes for each thread's `article`, applied on render and after every `update()`; `null` removes one; `class` adds tokens. `aria-labelledby`, `data-key` and the base class are the view's. |
| `onThreadMount(article, thread)` | Once per created article (listeners, keys); the cleanup you return runs when the article goes and on `dispose()`. |
| `renderThreadHeader(slot, thread)`, `renderThreadFooter(slot, thread)` | An empty element before / after the comments (`mx-comments-thread-header`, `-thread-footer`), filled by you when created and again after an `update()` that changed the thread (the previous cleanup runs first). No hook, no element. |
| `threadActions: 'comments-only'` | Resolve, reopen and re-attach are left to your footer; reply, edit and delete stay. Default `'all'`. |
| `mountBody(element, record)` | The DOM step after `renderBody` (task boxes, math, diagrams, highlighting, link clicks): after the HTML is inserted and again when that body changes (not on an update that keeps the body). |
| `renderCommentMeta(slot, record)` | An empty `mx-comments-meta-slot` in each comment's author line (after the name, before the date) for avatars and chips. |
| `formatExactDate(iso)` | The date becomes `<time datetime="ISO" title="…">`, the title being your exact form. |
| `liveRegion: false` | No `role="status"` element and no announcements: you announce. Read when the view is created. |

The header, footer and meta hooks run again when their thread's records change, when `update(records, options)` passes
options (every thread) and on `view.refresh(threadId?)` (one thread, or all): use it when your own state changed (the
active thread, permissions) without a record change. `threadAttributes` is re-applied on every update and refresh.

`thread` is a `CommentThreadContext`: the `CommentThreadInfo` fields plus `threadId`, `status`, `first` (the first
record) and `count`.

**What you put in a slot, or set through a hook, survives `update()`.** The diff never removes, reorders or rewrites the
contents or attributes of the header, footer and meta slots, and re-applies `threadAttributes` after it patches an
article. Cleanups run before a hook is called again, when its element is removed and on `dispose()`.

```typescript
import { createThreadView } from '@fsegurai/marked-extended-comments/thread';

const view = createThreadView(el, {
  records,
  renderBody: (markdown) => sanitize(renderMarkdown(markdown)),
  permissions: () => ({ reply: true, edit: true, delete: true, resolve: true }),
  liveRegion: false, // the panel announces "Thread 2 of 5" itself
  threadActions: 'comments-only', // resolve / reopen live in the footer below
  threadAttributes: (t) => ({ tabindex: '0', 'aria-current': t.threadId === activeId ? 'true' : null }),
  onThreadMount: (article, t) => {
    const focus = () => setActive(t.threadId);
    article.addEventListener('click', focus);
    return () => article.removeEventListener('click', focus);
  },
  renderThreadFooter: (slot, t) => {
    const button = document.createElement('button');
    button.textContent = t.status === 'resolved' ? 'Reopen' : 'Resolve';
    button.addEventListener('click', () => store.toggleResolved(t.threadId));
    slot.append(button);
    return () => button.remove();
  },
  renderCommentMeta: (slot, record) => slot.append(avatar(record.author)),
  mountBody: (element) => renderMath(element),
  formatExactDate: (iso) => new Date(iso).toLocaleString(),
});
```

## Rendered HTML

```html
<aside class="mx-comments mx-comments--block mx-comments--type-review mx-comments--status-open mx-comments--priority-high mx-comments-id-…"
       role="complementary" aria-label="Review comment">
  <div class="mx-comments-main">
    <div class="mx-comments-header">
      <span class="mx-comments-icon" aria-hidden="true"><span class="mx-comments-glyph mx-comments-icon-review"></span></span>
      <span class="mx-comments-label">Review</span>
      <div class="mx-comments-metadata"><span class="mx-comments-author">Author: Alice</span></div>
    </div>
    <div class="mx-comments-body">…</div>
  </div>
  <div class="mx-comments-thread"><div class="mx-comments-replies">…</div></div>
</aside>
```

Inline comments render a `<span class="mx-comments mx-comments--inline …" role="note">` with `mx-comments-content` and
`mx-comments-indicator`.

## Sanitizer notes

The default markup survives Angular's `SecurityContext.HTML`: the id and metadata move into class tokens and the type
icons are CSS masks. `unsafeHtml: true` emits the 18.0 markup instead.

| `unsafeHtml: true` (18.0) | Default |
|---------------------------|---------|
| `id="comment-x1y2"` | `mx-comments-id-comment-x1y2` |
| `data-comment-type`, `-status`, `-visibility`, `-author`, `-date` | `mx-comments-type-…`, `mx-comments-status-…`, … |
| `data-reply-to="parent"` | `mx-comments-replyTo-parent` (the reply link keeps `href="#parent"`) |
| `data-ticket="T-42"` | `mx-comments-dataTicket-T-42` |
| type `<svg>` icon | `<span class="mx-comments-glyph mx-comments-icon-note"></span>` |

## CSS classes

| Class | Purpose | Type |
|-------|---------|------|
| `mx-comments` | Comment root. | Both |
| `mx-comments--inline`, `mx-comments--block` | Inline or block comment. | Both |
| `mx-comments--type-<type>`, `mx-comments--status-<status>` | Type and status modifiers. | Both |
| `mx-comments--visibility-<visibility>` | Non-public visibility. | Both |
| `mx-comments--priority-<priority>`, `mx-comments--reply` | Priority and reply modifiers. | Block |
| `mx-comments-content`, `mx-comments-indicator` | Commented text and its icon. | Inline |
| `mx-comments-main`, `mx-comments-header`, `mx-comments-icon`, `mx-comments-label` | Header parts. | Block |
| `mx-comments-metadata`, `mx-comments-author`, `mx-comments-date`, `mx-comments-tags`, `mx-comments-priority` | Metadata line and items. | Block |
| `mx-comments-body`, `mx-comments-reply-link`, `mx-comments-thread`, `mx-comments-replies` | Body, reply link and thread. | Block |
| `mx-comments-glyph` | Type icon (CSS mask, or `<svg>` with `unsafeHtml`). | Both |
| `mx-is-hidden` | Hides a comment (add it yourself). | Both |
| `mx-comments-view`, `mx-comments-view-thread`, `mx-comments-view-heading`, `mx-comments-actions`, `mx-comments-action`, `mx-comments-composer`, `mx-comments-quote`, `mx-comments-orphaned`, `mx-comments-edited`, `mx-comments-deleted`, `mx-comments-resolved-by` | Thread view (`/thread`) | View |
| `mx-comments-icon-<type>`, `mx-comments-id-<id>`, `mx-comments-<key>-<value>` | Class tokens. | Both |

## CSS custom properties

All optional, with fallbacks; `comments-theme.css` declares the defaults on `:root` and switches under `body.dark`.

| Area | Properties |
|------|------------|
| Layout | `--mx-comments-block-margin`, `--mx-comments-header-gap`, `--mx-comments-metadata-gap`, `--mx-comments-replies-gap`, `--mx-comments-thread-padding`, `--mx-comments-divider-gap`, `--mx-comments-transition` |
| Icons | `--mx-comments-glyph-size`, `--mx-comments-glyph-size-header`, `--mx-comments-glyph-size-indicator`, `--mx-comments-icon` |
| Inline | `--mx-comments-inline-padding`, `--mx-comments-inline-radius`, `--mx-comments-inline-border-width`, `--mx-comments-inline-border-style`, `--mx-comments-inline-default-bg`, `--mx-comments-inline-default-border`, `--mx-comments-inline-default-hover-bg`, `--mx-comments-inline-default-hover-border` |
| Block | `--mx-comments-block-padding`, `--mx-comments-block-radius`, `--mx-comments-block-border-width`, `--mx-comments-block-bg`, `--mx-comments-surface`, `--mx-comments-body-color`, `--mx-comments-link-color` |
| Header | `--mx-comments-header-border-color`, `--mx-comments-header-font-size`, `--mx-comments-header-font-weight`, `--mx-comments-type-letter-spacing`, `--mx-comments-type-transform`, `--mx-comments-metadata-color` |
| Types | `--mx-comments-<type>-color`, `--mx-comments-<type>-inline-bg`, `--mx-comments-<type>-inline-border`, `--mx-comments-<type>-block-bg`, `--mx-comments-accent` (accent of the current type, set per `mx-comments--type-<type>`; was `--comment-accent`) |
| Motion | `--mx-comments-duration` (default `0.2s`), `--mx-comments-easing` (default `ease`); `--mx-comments-transition` replaces the whole shorthand |
| Spacing, size, borders and tints | `--mx-comments-inline-gap`, `--mx-comments-icon-size`, `--mx-comments-label-padding`, `--mx-comments-chip-padding`, `--mx-comments-border-width`, `--mx-comments-block-shadow`, `--mx-comments-icon-mix`, `--mx-comments-label-mix`, `--mx-comments-chip-mix` and the rest of the full list in the package README (since 18.2.0) |
| Thread view (`thread.css`) | `--mx-comments-view-gap`, `--mx-comments-heading-*`, `--mx-comments-quote-*`, `--mx-comments-orphaned-*`, `--mx-comments-deleted-opacity`, `--mx-comments-actions-*`, `--mx-comments-action-*`, `--mx-comments-primary-*`, `--mx-comments-focus-ring-*`, `--mx-comments-composer-*` |
| States | `--mx-comments-resolved-opacity`, `--mx-comments-archived-opacity`, `--mx-comments-private-opacity`, `--mx-comments-priority-high-bg`, `--mx-comments-priority-medium-bg`, `--mx-comments-priority-header-margin`, `--mx-comments-priority-header-padding`, `--mx-comments-priority-header-radius` |

## Styling

| File | Purpose |
|------|---------|
| `@fsegurai/marked-extended-comments/styles/comments.css` | Structure and type icons. |
| `@fsegurai/marked-extended-comments/styles/comments-theme.css` | Optional theme. |
| `@fsegurai/marked-extended-comments/styles/thread.css` | Look of the thread view (`/thread`), since 18.2.0. |

## Runtime

`attachComments(root, options?)` returns a `dispose` function.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `allowedDataAttributes` | `readonly string[]` | `[]` | Custom `data-*` names (case-insensitive) restored from `mx-comments-data*` tokens. |
| `observe` | `boolean` | `false` | Refresh after the children of `root` change. |

- Always restores `data-comment-*` and `data-reply-to` from the class tokens. Custom `data-*` attributes are restored
  only for names in `allowedDataAttributes`: content can write class tokens by hand, so restoring every token would
  let it forge attributes other scripts trust (`data-line`, `data-full-src`).
- Restored attributes are per element: call `attachComments.refresh(root)` after a re-render, or use `observe`.
- Reply links scroll to the parent inside `root` only.
- Event: `marked-extended:comments:navigate` with `detail: { id, from }`, dispatched on the target comment.

```js
attachComments(container, { allowedDataAttributes: ['data-ticket'] });
```

## Exported constants

| Export | Value |
|--------|-------|
| `COMMENT_TYPES` | `note`, `question`, `suggestion`, `issue`, `internal`, `review`, `todo` |
| `COMMENT_STATUSES` | `open`, `resolved`, `archived` |
| `COMMENT_VISIBILITIES` | `public`, `private`, `dev-only`, `editors-only` |
| `COMMENT_PRIORITIES` | `low`, `medium`, `high` |
| `defaultCommentsLabels` | Frozen English labels (see the `labels` table). |

## Changes in 18.3.0

- `createThreadView` gains host-owned chrome options: `threadAttributes`, `onThreadMount`, `renderThreadHeader`,
  `renderThreadFooter`, `threadActions`, `mountBody`, `renderCommentMeta`, `formatExactDate` and `liveRegion`, plus
  `view.refresh(threadId?)`. All are optional; without them the output is that of 18.2.0.
- Fixed: `mountBody` no longer runs again on an update that keeps the body (the view recorded the body's HTML after the
  hook had drawn on it, so the next update saw a difference).

## Changes in 18.2.0

- New `@fsegurai/marked-extended-comments/thread` entry (and `@fsegurai/marked-extended-bundle/thread`): records,
  `renderThreadRecords`, `createThreadView`, the composer, `parseCommentRecords` and `toCommentsMarkdown`. The plugin's
  own output is unchanged.
- `CommentsLabels` keeps its 18.1.0 keys; the new ones are optional (`ThreadLabels`).
- `--mx-comments-transition` is no longer declared on `:root` (it would override the new `--mx-comments-duration`);
  setting it still replaces the whole transition shorthand.
- Every style value has a `--mx-comments-*` custom property, with today's value as the default.

## Changes in 18.1.0

- `CommentOptions` renamed `CommentsOptions` (the old name is a deprecated alias).
- Classes renamed: `marked-extended-comment*` → `mx-comments`, `mx-comments--<modifier>`, `mx-comments-<part>`;
  `comment-content` → `mx-comments-main`, `comment-replies` → `mx-comments-thread`, `comment-icon` →
  `mx-comments-glyph`, `hidden` → `mx-is-hidden`. `className` defaults to `'mx-comments'`.
- Custom properties renamed from `--marked-comments-*` to `--mx-comments-*`, and `--comment-accent` to
  `--mx-comments-accent`.
- `attachComments` restores custom `data-*` attributes only when listed in `allowedDataAttributes`.
- Labels are HTML-escaped; new `labels`, `locale` and `timeZone` options; date-only values keep their calendar date.
- New exports: `COMMENT_TYPES`, `COMMENT_STATUSES`, `COMMENT_VISIBILITIES`, `COMMENT_PRIORITIES`, `defaultCommentsLabels`.
- `labels` also takes a function, read at each parse.
- `comments-theme` derives its surface, text, border, radius and type colors from the `--mx-*` base tokens when they
  are set on `:root`.

## Next step

- [Runtime contract](../guides/runtime-contract.md)
