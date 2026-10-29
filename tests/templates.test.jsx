import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { TEMPLATES, TEMPLATE_CATEGORIES } from '../src/templates/registry.js';
import { TEMPLATE_COMPONENTS } from '../src/templates/index.jsx';
import { PACKS, THEME_ORDER, packCss, packTokens, splitLightDark } from '../src/themes/packs.js';
import { auditConstitution } from '../src/constitution/audit.js';

describe('templates', () => {
  it('every template of the registry has a component, and the other way round', () => {
    expect(TEMPLATES.map((t) => t.id).sort()).toEqual(Object.keys(TEMPLATE_COMPONENTS).filter((id) => id !== 'theme-preview').sort());
    for (const t of TEMPLATES) expect(TEMPLATE_CATEGORIES).toContain(t.category);
  });

  it.each(TEMPLATES.map((t) => [t.id]))('%s renders a page with text and no period at the end of a sentence', (id) => {
    const Template = TEMPLATE_COMPONENTS[id];
    const { container, unmount } = render(<Template />);
    expect(container.textContent.trim().length).toBeGreaterThan(20);
    const broken = auditConstitution(container).filter((v) => v.id === 'C6');
    expect(broken).toEqual([]);
    unmount();
  });
});

describe('theme packs', () => {
  it('the six themes of Astryx are packs', () => {
    expect(THEME_ORDER).toEqual(['neutral', 'stone', 'gothic', 'matcha', 'y2k', 'butter']);
    for (const name of THEME_ORDER) expect(PACKS[name].title).toBeTruthy();
  });

  it('splits light-dark() at its top-level comma', () => {
    expect(splitLightDark('light-dark(rgb(1, 2, 3), #fff)')).toEqual(['rgb(1, 2, 3)', '#fff']);
    expect(splitLightDark('#abc')).toEqual(['#abc', '#abc']);
  });

  it.each(THEME_ORDER)('%s sets the main colors in both modes and a scoped stylesheet', (name) => {
    const t = packTokens(name);
    for (const k of ['--baseui-Text-and-Icon-Primary', '--baseui-Background-Primary', '--baseui-Background-Brand']) {
      expect(t.light[k]).toBeTruthy();
      expect(t.dark[k]).toBeTruthy();
    }
    const css = packCss(name);
    expect(css).toContain(`:root[data-pack="${name}"]`);
    expect(css).toContain(`[data-theme="dark"]`);
  });

  it('a dark-only theme also answers to the light mode', () => {
    expect(packCss('gothic')).toContain('[data-theme="light"]');
  });
});
