// The toast puts its icon, text and buttons in the middle for one line of text and at the top for several.
import { describe, expect, test, afterEach, vi } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { ToastProvider, useToast } from '../src/components/Toast.jsx';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function Open({ message }) {
  const { toast } = useToast();
  return <button type="button" onClick={() => toast({ message, status: 'success', duration: 0 })}>open</button>;
}

async function show(message, textHeight) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function rect() {
    const h = this.getAttribute?.('data-slot') === 'toast-text' ? textHeight : 0;
    return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: h, width: 100, height: h, toJSON: () => ({}) };
  });
  vi.spyOn(window, 'getComputedStyle').mockImplementation(() => ({ lineHeight: '24px', getPropertyValue: () => '' }));
  render(<ToastProvider><Open message={message} /></ToastProvider>);
  await act(async () => { screen.getByText('open').click(); });
  return document.querySelector('[data-slot="toast"]');
}

describe('toast alignment', () => {
  test('one line is centered', async () => {
    const t = await show('Short', 24);
    expect(t.getAttribute('data-lines')).toBe('single');
  });
  test('several lines stand at the top', async () => {
    const t = await show('A long text that wraps onto a second line', 48);
    expect(t.getAttribute('data-lines')).toBe('multi');
  });
});
