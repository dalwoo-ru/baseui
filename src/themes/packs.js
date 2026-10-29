// Theme packs: a whole theme (colors of both modes, the radius scale, the fonts) that replaces the defaults of tokens.css.
// The six packs are the themes of Astryx (astryx.js), mapped onto the baseui tokens here. A pack is a style sheet scoped to
// an element with data-pack, so it works for the whole page (on <html>) and for a preview frame alike.
import { ASTRYX_THEMES, THEME_ORDER } from './astryx.js';

export { THEME_ORDER };
export const PACKS = ASTRYX_THEMES;

/** Splits `light-dark(a, b)` at its top-level comma; a plain value is the same in both modes. */
export function splitLightDark(value) {
  const v = value.trim();
  if (!v.startsWith('light-dark(')) return [v, v];
  const inner = v.slice('light-dark('.length, -1);
  let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && depth === 0) return [inner.slice(0, i).trim(), inner.slice(i + 1).trim()];
  }
  return [inner.trim(), inner.trim()];
}

// baseui token -> the Astryx token it takes its value from
const COLOR_MAP = {
  'Text-and-Icon-Primary': '--color-text-primary',
  'Text-and-Icon-Secondary': '--color-text-secondary',
  'Text-and-Icon-Disabled': '--color-text-disabled',
  'Text-and-Icon-Accent': '--color-text-accent',
  'Background-Primary': '--color-background-surface',
  'Background-Secondary': '--color-background-body',
  'Background-Tertiary': '--color-border-emphasized',
  'Background-Disabled': '--color-background-muted',
  'Background-Accent': '--color-accent',
  'Background-Brand': '--color-accent',
  'Border-Primary': '--color-border',
  'Border-Accent': '--color-border-emphasized',
  'Border-Disabled': '--color-border',
  'Extensions-Text-and-Icon-OnBrand': '--color-on-accent',
  'Extensions-Text-and-Icon-OnColor': '--color-on-accent',
  'Extensions-Background-InversePrimary': '--color-accent',
  'Extensions-Background-Surface': '--color-background-card',
  'Extensions-Background-Success': '--color-success',
  'Extensions-Background-Warning': '--color-warning',
  'Extensions-Background-Error': '--color-error',
  'Extensions-Background-LightAccent': '--color-accent-muted',
  'Extensions-Background-LightSuccess': '--color-success-muted',
  'Extensions-Background-LightWarning': '--color-warning-muted',
  'Extensions-Background-LightError': '--color-error-muted',
  'Extensions-Text-and-Icon-Success': '--color-text-success',
  'Extensions-Text-and-Icon-Warning': '--color-text-warning',
  'Extensions-Text-and-Icon-Error': '--color-text-error',
  'Extensions-Border-Success': '--color-success',
  'Extensions-Border-Warning': '--color-warning',
  'Extensions-Border-Error': '--color-error',
  'Extensions-Border-Accent': '--color-border-emphasized',
  'Shadow-Color': '--color-shadow',
};

// the hover state of a token is the token mixed a little with the text color
const HOVERS = [
  'Text-and-Icon-Primary', 'Text-and-Icon-Secondary', 'Text-and-Icon-Accent', 'Background-Primary', 'Background-Secondary', 'Background-Tertiary',
  'Background-Accent', 'Background-Brand', 'Background-Disabled', 'Border-Primary', 'Border-Accent',
  'Extensions-Background-Success', 'Extensions-Background-Warning', 'Extensions-Background-Error', 'Extensions-Background-InversePrimary',
  'Extensions-Background-LightAccent', 'Extensions-Background-LightSuccess', 'Extensions-Background-LightWarning', 'Extensions-Background-LightError',
  'Extensions-Border-Success', 'Extensions-Border-Warning', 'Extensions-Border-Error', 'Extensions-Border-Accent',
];

const px = (v) => {
  const m = String(v).trim().match(/^([\d.]+)(px|rem)$/);
  return m ? (m[2] === 'rem' ? parseFloat(m[1]) * 16 : parseFloat(m[1])) : 12;
};
const fontOf = (css) => css.replace(/\s+/g, ' ').trim();

/** What a pack sets, as plain data: the colors of each mode, the radius scale and the fonts. */
export function packTokens(name) {
  const pack = PACKS[name];
  const light = {};
  const dark = {};
  for (const [token, from] of Object.entries(COLOR_MAP)) {
    const value = pack.tokens[from];
    if (!value) continue;
    const [l, d] = splitLightDark(value);
    light[`--baseui-${token}`] = l;
    dark[`--baseui-${token}`] = d;
  }
  // the container radius of the pack against the 12px of the baseui default: one number scales the whole radius scale
  const scale = Math.round((px(pack.tokens['--radius-container']) / 12) * 100) / 100;
  return {
    light,
    dark,
    scale,
    bodyFont: fontOf(pack.tokens['--font-family-body']),
    headingFont: fontOf(pack.tokens['--font-family-heading']),
  };
}

const block = (selector, vars) => `${selector} { ${Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(' ')} }`;

/** The style sheet of a pack. `scope` is the selector of the element that carries data-pack (":root" by default). */
export function packCss(name, scope = ':root') {
  const t = packTokens(name);
  const sel = `${scope}[data-pack="${name}"]`;
  const hover = (mode) => {
    const out = {};
    for (const token of HOVERS) if (t[mode][`--baseui-${token}`]) out[`--baseui-${token}-Hover`] = `color-mix(in srgb, var(--baseui-${token}) 90%, var(--baseui-Text-and-Icon-Primary) 10%)`;
    out['--baseui-Background-Transparent-Hover'] = 'color-mix(in srgb, var(--baseui-Text-and-Icon-Primary) 6%, transparent)';
    return out;
  };
  const common = {
    '--baseui-radius-scale': String(t.scale),
    '--baseui-Typography-Font-Family': t.bodyFont,
    '--baseui-Typography-Headline-Font-Family': t.headingFont,
  };
  const darkOnly = PACKS[name].mode === 'dark';
  return [
    block(sel, { ...common, ...t.light, ...hover('light') }),
    block(`${sel}[data-theme="dark"]`, { ...t.dark, ...hover('dark') }),
    darkOnly ? block(`${sel}[data-theme="light"]`, { ...t.dark, ...hover('dark') }) : '',
  ].filter(Boolean).join('\n');
}

const SPECIAL = { 'Playwrite US Trad': 'Playwrite+US+Trad', 'DM Sans': 'DM+Sans' };
/** The Google Fonts stylesheet urls a pack needs. */
export const fontUrls = (name) => PACKS[name].fonts.map((f) => `https://fonts.googleapis.com/css2?family=${SPECIAL[f] || f.replace(/ /g, '+')}${f === 'Playwrite US Trad' ? '' : ':wght@400;500;600;700'}&display=swap`);

/** Adds the stylesheet and the fonts of a pack to a document (once per pack). */
export function installPack(doc, name) {
  if (!PACKS[name]) return;
  let style = doc.getElementById('baseui-packs');
  if (!style) {
    style = doc.createElement('style');
    style.id = 'baseui-packs';
    doc.head.append(style);
  }
  if (!style.textContent.includes(`data-pack="${name}"`)) style.textContent += `${packCss(name)}\n`;
  for (const href of fontUrls(name)) {
    if (doc.querySelector(`link[href="${href}"]`)) continue;
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    doc.head.append(link);
  }
}

/** The rows of the token table of a pack page: a baseui token and its value in light and in dark. */
export function packRows(name) {
  const t = packTokens(name);
  return Object.keys(t.light).map((k) => ({ token: k.replace('--baseui-', ''), light: t.light[k], dark: t.dark[k] }));
}
