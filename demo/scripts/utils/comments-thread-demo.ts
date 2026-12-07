/**
 * DEMO ONLY: a live comment thread built on the records API of `@fsegurai/marked-extended-comments/thread`.
 *
 * The records live in an in-memory array (the "store"); the view never changes them: every action event is applied
 * here and answered with `view.update(records)`. Post a reply, edit, delete (a tombstone), resolve and reopen.
 */
import { marked } from 'marked';
import { createThreadView } from '../../../packages/comments/src/thread';
import type { CommentActionDetail, CommentRecord } from '../../../packages/comments/src/types';
import { sanitizeForPreview } from './sanitized-preview';

const ME = 'You';
const now = () => new Date().toISOString();

function seed(): CommentRecord[] {
  return [
    {
      id: 'c1',
      threadId: 't1',
      author: 'Alice',
      createdAt: '2026-12-01T09:00:00Z',
      type: 'question',
      quote: 'Should we use the v2 API here?',
      body: 'Is the **v2 API** stable enough for this?',
    },
    { id: 'c2', threadId: 't1', author: 'Bob', createdAt: '2026-12-01T10:30:00Z', body: 'Yes, it shipped last week.' },
  ];
}

/** Mounts the demo thread into `container` and returns its disposer. */
export function mountCommentsThreadDemo(container: HTMLElement): () => void {
  let records = seed();
  let counter = records.length;

  const view = createThreadView(container, {
    records,
    renderBody: (markdown) => sanitizeForPreview(marked.parse(markdown, { async: false }) as string),
    showResolvedComments: true,
    permissions: (record) => ({
      reply: true,
      edit: record.author === ME,
      delete: record.author === ME,
      resolve: true,
    }),
  });

  /** The store: applies one action to the records. */
  const apply = ({ action, commentId, threadId, body, mode }: CommentActionDetail): void => {
    if (action === 'submit' && body && mode === 'edit') {
      records = records.map((r) => (r.id === commentId ? { ...r, body, editedAt: now() } : r));
    } else if (action === 'submit' && body) {
      records = [...records, { id: `r${++counter}`, threadId, author: ME, createdAt: now(), body }];
    } else if (action === 'delete') {
      records = records.map((r) => (r.id === commentId ? { ...r, body: '', deletedAt: now() } : r));
    } else if (action === 'resolve' || action === 'reopen') {
      const resolved = action === 'resolve';
      records = records.map((r) =>
        r.id === commentId
          ? {
              ...r,
              status: resolved ? 'resolved' : 'open',
              resolvedBy: resolved ? ME : undefined,
              resolvedAt: resolved ? now() : undefined,
            }
          : r,
      );
    } else {
      return; // reply, edit and cancel only open or close the composer
    }
    view.update(records);
  };

  const onAction = (event: Event): void => apply((event as CustomEvent<CommentActionDetail>).detail);
  container.addEventListener('marked-extended:comments:action', onAction);
  return () => {
    container.removeEventListener('marked-extended:comments:action', onAction);
    view.dispose();
  };
}
