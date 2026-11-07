// The theme of Overgear (the showcase and the example share it, in one cookie): the global settings of the system (...)
// Overgear has no glass, no floating bars and no blur in the header.
import { DEFAULT, applyTheme, loadTheme, setThemeStart } from '../../site/theme.js';
import { CATALOGUE_FONTS } from './fonts/catalogue/catalogue.js';
import { registerIconMap } from '../../src/icon-sets.js';
import iconMap from './icons.map.js';

registerIconMap(iconMap);   // the icons of the project in the icon sets of the theme (node tools/icons/switch.mjs overgear --write)

export const COOKIE = 'baseui-overgear-theme';
/** The five steps of the blue cast of the dark theme: the share of the chroma of its grays that stays. The last one is the full cast of Overgear. */
export const TINT_STEPS = [0, 0.25, 0.5, 0.75, 1];
export const TINT_DEFAULT = TINT_STEPS.length - 1;
/**
 * The sans-serif fonts of the catalogue uncut.wtf (a free typeface catalogue) that are served from a CDN under an open license (SIL OFL 1.1): the fonts of Fontsource, linked from jsdelivr,
 * loaded when chosen and not before. Only fonts with a bold are listed (Hedvig Letters Sans has a regular only). [key (the id at Fontsource), name, weights]. The others of the catalogue that we may ship and that have a bold are in this repository (project/overgear/fonts/catalogue,
 * CATALOGUE_FONTS); the rest of its sans-serif fonts are not here: see project/overgear/fonts/catalogue/README.md.
 */
export const UNCUT_FONTS = [
  ['geist', 'Geist', [400, 500, 600, 700]], ['instrument-sans', 'Instrument Sans', [400, 500, 600, 700]], ['pretendard', 'Pretendard', [400, 500, 600, 700]],
  ['uncut-sans', 'Uncut Sans', [400, 500, 600, 700]], ['inclusive-sans', 'Inclusive Sans', [400, 500, 600, 700]], ['tasa-orbiter', 'TASA Orbiter', [400, 500, 600, 700]],
  ['hauora-sans', 'Hauora Sans', [400, 500, 600, 700]], ['kulim-park', 'Kulim Park', [400, 600, 700]], ['zen-kaku-gothic-new', 'Zen Kaku Gothic New', [400, 500, 700]],
];
/**
 * The fonts of the Theme page, in the order of its list: TT Interphases Pro, the font of the live site (linked from the overgear repository; Inter stands in until it loads) comes first,
 * the others follow in alphabetical order: Apfel Grotezk (bundled, the font of this showcase), the fonts of the catalogue from the CDN and those of this repository. The key of the live
 * site's font is `site` (it was the name of its set). [key, name]
 */
const byName = ([, a], [, b]) => a.localeCompare(b, 'en', { sensitivity: 'base' });
export const FONTS = [['site', 'TT Interphases Pro'], ...[['apfel', 'Apfel Grotezk'], ...UNCUT_FONTS.map(([key, name]) => [key, name]), ...CATALOGUE_FONTS].sort(byName)];
export const FONTS_DEFAULT = 'apfel';
/** What a browser with no cookie starts with: the font of the live site, the rounded shape, radius 12, enhanced animation, the blue cast 3 of 5, the blue brand and World of Warcraft as the audience. */
export const START = { ...DEFAULT, brand: 'blue', shape: 'rounded', radius: 12, motion: 'enhanced', tint: 2, fonts: 'site', audience: 'wow' };
setThemeStart(COOKIE, START);
/**
 * Every setting of START has a place: a row on the Theme page (SHOWN), a value the product fixes (FIXED: `resolveTheme`), or it is left to the documentation site (UNUSED).
 * project/overgear/tests/theme-settings.test.js holds the page and the lists to START, so a new setting cannot be forgotten and a stale row cannot stay.
 */
export const SHOWN = ['fonts', 'shape', 'radius', 'motion', 'iconSet', 'tint', 'brand', 'brandColor', 'audience'];
export const FIXED = { floating: false, glass: false };
export const UNUSED = ['preset', 'headingFont', 'textFont'];
const fontOf = (t) => (FONTS.some(([key]) => key === t.fonts) ? t.fonts : FONTS_DEFAULT);
const stylesheet = (id, href) => {
  if (document.querySelector(`link[data-font="${id}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.dataset.font = id; link.href = href;
  document.head.append(link);
};

/** The theme as the page applies it: no floating and no glass. */
export function resolveTheme(t) {
  return { ...t, ...FIXED };
}

/** Writes the settings on <html>. */
export function applyOvergearTheme(t) {
  applyTheme(resolveTheme(t));
  const fonts = fontOf(t);
  document.documentElement.dataset.ogFonts = fonts;
  if (fonts === 'site') stylesheet('Inter', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  // a font of the catalogue: the name for overgear.css to put in the font variables; one from the CDN also gets its weights from Fontsource (the others are in catalogue.css, fetched when used)
  const uncut = UNCUT_FONTS.find(([key]) => key === fonts);
  if (uncut) for (const weight of uncut[2]) stylesheet(`${uncut[0]}-${weight}`, `https://cdn.jsdelivr.net/npm/@fontsource/${uncut[0]}@5/${weight}.css`);
  const named = FONTS.find(([key]) => key === fonts);
  if (fonts !== 'site' && fonts !== FONTS_DEFAULT && named) document.documentElement.style.setProperty('--og-font', `"${named[1]}"`);
  else document.documentElement.style.removeProperty('--og-font');
  document.documentElement.style.setProperty('--og-tint', String(TINT_STEPS[t.tint ?? TINT_DEFAULT] ?? 1));
}

/** Applies the stored theme now and again when the light/dark theme changes (the brand text color depends on it). */
export function startOvergearTheme() {
  const run = () => applyOvergearTheme(loadTheme(COOKIE));
  run();
  new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
