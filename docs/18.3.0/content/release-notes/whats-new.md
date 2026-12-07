---
label: What's New in 18.3.0
description: The highlights of 18.3.0, an additive minor release that lets a host keep its own chrome around the comments thread view.
order: 1
tags: [ "release-notes", "overview" ]
keywords: [ "what's new", "createThreadView", "threadAttributes", "renderThreadHeader", "mountBody", "liveRegion" ]
---

# What's New in 18.3.0

> **18.3.0 is an additive minor release.** Every new option of the comments thread view is off by default: without them
> the markup and the behaviour are those of 18.2.0. There is nothing to migrate from 18.1.x or 18.2.x. Coming from
> 18.0.x? Read [Migrating to 18.1](../guides/migration-18.1.md) first.

All 20 packages ship as 18.3.0 with the `marked ^18` peer.

## Host-owned chrome for the thread view

An app with its own thread card (a header with the quoted text, a footer with its own buttons and menu, avatars,
post-processed bodies) keeps it while `createThreadView` keeps the structure, the diffing, the composer and the comment
actions:

```typescript
import { createThreadView } from '@fsegurai/marked-extended-comments/thread';

const view = createThreadView(el, {
  records,
  renderBody: (markdown) => sanitize(renderMarkdown(markdown)),
  liveRegion: false, // the host announces itself
  threadActions: 'comments-only', // resolve / reopen live in the host's footer
  threadAttributes: (t) => ({ tabindex: '0', 'aria-current': t.threadId === activeId ? 'true' : null }),
  renderThreadFooter: (slot, t) => slot.append(resolveButton(t)),
  renderCommentMeta: (slot, record) => slot.append(avatar(record.author)),
  mountBody: (element) => renderMath(element),
  formatExactDate: (iso) => new Date(iso).toLocaleString(),
});

view.refresh(); // host state changed (active thread, permissions): re-run the slot hooks
```

What a host puts in a slot, or sets through a hook, survives `update()`. Details:
[Comments](../extensions/comments.md#host-owned-chrome-1830).

## `tokenizeList` for a host's own list tokenizer

`@fsegurai/marked-extended-lists` exports `tokenizeList`, the tokenizer behind `markedExtendedLists()`. Call it with
Marked's tokenizer as `this` from your own `tokenizer.list`, then render with `renderList`:

```typescript
import { renderList, tokenizeList, withCheckboxTokens } from '@fsegurai/marked-extended-lists';

marked.use({
  tokenizer: {
    list(src) {
      const list = tokenizeList.call(this, src); // ExtendedListToken | undefined
      return list && withCheckboxTokens(list);
    },
  },
  renderer: {
    list(token) {
      return renderList(token, (item) => this.listitem(item));
    },
  },
});
```

Details: [Lists](../extensions/lists.md#numbering-and-checkbox-api-for-host-renderers).

## Fixed

`mountBody` no longer runs again on a thread view update that keeps the body.

## Earlier releases

- Full list: [18.3.0 release notes](18.3.0.md)
- [18.2.0](18.2.0.md): code block header, lists numbering API, comments as data and the thread view.
- [18.1.0](18.1.0.md): new packages and the breaking changes of the 18.1 line.
