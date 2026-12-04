import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { click, installDom } from '../../../packages/.helper/testing/dom';
import { mountCommentsThreadDemo } from './comments-thread-demo';

/** The playground's live thread: post, reply, resolve against an in-memory array. */
describe('demo comments thread', () => {
  let previous: PropertyDescriptor | undefined;
  beforeEach(() => {
    const window = installDom();
    previous = Object.getOwnPropertyDescriptor(globalThis, 'DOMParser');
    Object.defineProperty(globalThis, 'DOMParser', { value: window.DOMParser, writable: true, configurable: true });
  });
  afterEach(() => {
    if (previous) Object.defineProperty(globalThis, 'DOMParser', previous);
    else delete (globalThis as { DOMParser?: unknown }).DOMParser;
  });

  test('renders the seed thread, posts a reply, resolves and reopens it', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const dispose = mountCommentsThreadDemo(container);
    const ids = () =>
      Array.from(container.querySelectorAll('[data-key^="c:"]')).map((el) => el.getAttribute('data-key'));
    expect(ids()).toEqual(['c:c1', 'c:c2']);
    expect(container.querySelector('article h3')?.textContent).toBe('Should we use the v2 API here?');

    click(container.querySelector('[data-key="c:c1"] [data-action="reply"]') as Element);
    const input = container.querySelector('textarea') as HTMLTextAreaElement;
    input.value = 'Thanks, **done**';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    click(container.querySelector('.mx-comments-action--post') as Element);
    expect(ids()).toEqual(['c:c1', 'c:c2', 'c:r3']);
    expect(container.querySelector('[data-key="c:r3"] .mx-comments-text strong')?.textContent).toBe('done');

    click(container.querySelector('[data-key="c:c1"] [data-action="resolve"]') as Element);
    expect(container.querySelector('.mx-comments-resolved-by')?.textContent).toContain('Resolved by You');
    click(container.querySelector('[data-key="c:c1"] [data-action="reopen"]') as Element);
    expect(container.querySelector('.mx-comments-resolved-by')).toBeNull();

    dispose();
    expect(container.innerHTML).toBe('');
  });
});
