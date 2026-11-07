// The icon sets: the sets of the code are the modules of lib/icons, and an Icon draws from the set it is given, leaving out what the set does not have.
import { readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { Icon } from '../src/components/Icon.jsx';
import { ICON_SETS, ICON_SET_OPTIONS, BASE_SET, loadIconSet, iconSetOf, phosphorStyle } from '../src/icon-sets.js';

describe('the icon sets', () => {
  test('every set but the base one is a module of lib/icons, and no module is left out', () => {
    const files = readdirSync('lib/icons').map((f) => f.slice(0, -3)).sort();
    expect(ICON_SET_OPTIONS.filter((id) => id !== BASE_SET).sort()).toEqual(files);
  });
  test('what a set can do is told by the data of the set', async () => {
    for (const { id, can } of ICON_SETS.filter((s) => s.id !== BASE_SET)) {
      const data = await loadIconSet(id);
      expect([id, !!data.filled]).toEqual([id, can.filled]);
      expect([id, data.kind === 'stroke' && can.weight === 'stroke' || data.kind === 'fill' && can.weight !== 'stroke']).toEqual([id, true]);
    }
  });
  test('phosphor takes the style nearest to a stroke width', () => {
    expect([1, 1.5, 2, 2.5].map(phosphorStyle)).toEqual(['thin', 'light', 'regular', 'bold']);
  });
});

describe('Icon with a set', () => {
  test('draws the icon of the set once it is loaded (the name is looked up by its words)', async () => {
    const { container } = render(<Icon set="lucide" name="ShoppingCart01" size={20} />);
    await waitFor(() => expect(container.querySelector('[data-set="lucide"]')).not.toBeNull());
    const svg = container.querySelector('svg');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('stroke-width')).toBe('2');
    expect(svg.innerHTML).toContain('<circle');
  });
  test('a set without solid icons draws the outline one, and a set with them draws the solid one', async () => {
    const lucide = render(<Icon set="lucide" name="Star01" filled />);
    await waitFor(() => expect(lucide.container.querySelector('[data-set="lucide"]')).not.toBeNull());
    expect(lucide.container.querySelector('[data-filled]')).toBeNull();
    expect(lucide.container.querySelector('svg').getAttribute('fill')).toBe('none');
    const tabler = render(<Icon set="tabler" name="Star01" filled />);
    await waitFor(() => expect(tabler.container.querySelector('[data-set="tabler"]')).not.toBeNull());
    expect(tabler.container.querySelector('[data-filled]')).not.toBeNull();
    expect(tabler.container.querySelector('svg').getAttribute('fill')).toBe('currentColor');
  });
  test('a set without a stroke ignores the weight: Material draws the same, Phosphor takes a style', async () => {
    const a = render(<Icon set="material" name="Star01" weight={1} />);
    const b = render(<Icon set="material" name="Star01" weight={2.5} />);
    await waitFor(() => expect(a.container.querySelector('[data-set="material"]')).not.toBeNull());
    await waitFor(() => expect(b.container.querySelector('[data-set="material"]')).not.toBeNull());
    expect(a.container.querySelector('svg').innerHTML).toBe(b.container.querySelector('svg').innerHTML);
    const thin = render(<Icon set="phosphor" name="Star01" weight={1} />);
    const bold = render(<Icon set="phosphor" name="Star01" weight={2.5} />);
    await waitFor(() => expect(thin.container.querySelector('[data-set="phosphor"]')).not.toBeNull());
    await waitFor(() => expect(bold.container.querySelector('[data-set="phosphor"]')).not.toBeNull());
    expect(thin.container.querySelector('svg').innerHTML).not.toBe(bold.container.querySelector('svg').innerHTML);
  });
  test('a name with no near name draws the icon of the base set', async () => {
    const { container } = render(<Icon set="material" name="ChevronDown" />);
    await loadIconSet('material');
    await new Promise((r) => setTimeout(r, 20));
    expect(container.querySelector('[data-set]')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });
  test('the set of the theme is the default, and the base set draws the components as before', async () => {
    document.documentElement.dataset.iconSet = 'tabler';
    const { container } = render(<Icon name="Star01" />);
    await waitFor(() => expect(container.querySelector('[data-set="tabler"]')).not.toBeNull());
    document.documentElement.dataset.iconSet = 'base';
    expect(iconSetOf('base').id).toBe('base');
    delete document.documentElement.dataset.iconSet;
  });
});
