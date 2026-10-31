// Render of every story in jsdom: the markup of each example is a snapshot, so a refactor that changes
// what a component renders shows up as a diff. Stories that need the browser are recorded as such.
import { readdirSync } from 'node:fs';
import { createElement } from 'react';
import { cleanup, render as mount } from '@testing-library/react';
import { beforeAll, afterAll, describe, expect, test, vi } from 'vitest';

// The calendar stories draw "today": the clock stands still, or every snapshot of a date would change at midnight
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-10-30T12:00:00')); });
afterAll(() => vi.useRealTimers());

const dirs = ['src/stories', 'src/foundations', 'src/theming'];
// sources are .jsx; a .js beside one is its build output
const files = dirs.flatMap((d) => readdirSync(d).filter((f) => /\.stories\.jsx?$/.test(f)).map((f) => `${d}/${f}`)).filter((f, _, all) => f.endsWith('.jsx') || !all.includes(`${f}x`)).sort();

function renderStory(meta, story) {
  const args = { ...meta.args, ...story.args };
  const render = story.render || meta.render;
  const decorators = [...(story.decorators || []), ...(meta.decorators || [])];
  const ctx = { args, parameters: { ...meta.parameters, ...story.parameters }, globals: {}, argTypes: meta.argTypes, component: meta.component };
  let Story = () => (render ? render(args, ctx) : createElement(meta.component, args));
  for (const deco of decorators) { const Prev = Story; Story = () => deco(() => createElement(Prev), ctx); }
  mount(createElement(Story));
  // React's useId counter depends on the order in which the files run, so ids are renumbered by first appearance (links between ids stay intact).
  const seen = new Map();
  const html = document.body.innerHTML.replace(/_r_[0-9a-z]+_/g, (id) => `_r_${seen.get(id) ?? seen.set(id, seen.size).get(id)}_`);
  cleanup();
  return html;
}

describe.each(files.map((f) => [f.replace(/x$/, ''), f]))('%s', (_, file) => {
  test('renders', async () => {
    const mod = await import(/* @vite-ignore */ `../${file}`);
    const meta = mod.default;
    const out = {};
    for (const [name, story] of Object.entries(mod)) {
      if (name === 'default' || name.startsWith('__') || typeof story !== 'object') continue;
      try { out[name] = renderStory(meta, story); } catch (e) { out[name] = `ERROR: ${String(e.message).slice(0, 120)}`; }
    }
    expect(out).toMatchSnapshot();
  });
});
