// Render of every story in jsdom: the markup of each example is a snapshot, so a refactor that changes
// what a component renders shows up as a diff. Stories that need the browser are recorded as such.
import { readdirSync } from 'node:fs';
import { createElement } from 'react';
import { cleanup, render as mount } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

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
  const html = document.body.innerHTML;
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
