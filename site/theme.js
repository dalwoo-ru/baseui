import { installPack, PACKS } from '../src/themes/packs.js';

// The theme of the documentation site: presets, brand color, shape, radius and fonts. It is applied to <html> at once
// and kept in a cookie, so the choice survives reloads on this device.

const BRANDS = {
  default: null,
  blue: 'var(--baseui-Accent-Colors-Blue)', green: 'var(--baseui-Accent-Colors-Green)', pink: 'var(--baseui-Accent-Colors-Pink)', orange: 'var(--baseui-Accent-Colors-Orange)',
  red: 'var(--baseui-Accent-Colors-Red)', 'blue-light': 'var(--baseui-Accent-Colors-Blue-Light)', 'green-light': 'var(--baseui-Accent-Colors-Green-Light)',
};
export const BRAND_OPTIONS = [...Object.keys(BRANDS), 'custom'];

// name → [family, weights]; every family has Cyrillic.
export const HEADLINE_FONTS = {
  Geist: null, Unbounded: '400;600;700', 'Montserrat Alternates': '400;600;700', 'Playfair Display': '400;600;700', Comfortaa: '400;600;700', Oswald: '400;600;700', 'Russo One': '',
};
export const TEXT_FONTS = {
  Geist: null, Inter: '400;600;700', Manrope: '400;600;700', Roboto: '400;500;700', 'Open Sans': '400;600;700', 'PT Sans': '400;700', Nunito: '400;600;700', 'Golos Text': '400;600;700', Onest: '400;600;700', 'IBM Plex Sans': '400;600;700',
};

export const DEFAULT = { pack: 'none', preset: 'default', brand: 'default', brandColor: '#575df6', shape: 'rounded', radius: 12, headingFont: 'Geist', textFont: 'Geist', motion: 'basic', floating: false, glass: false };
export const PRESETS = {
  default: { ...DEFAULT },
  ocean: { pack: 'none', brand: 'blue', shape: 'rounded', radius: 16, headingFont: 'Montserrat Alternates', textFont: 'Inter', motion: 'enhanced', floating: false, glass: true },
  forest: { pack: 'none', brand: 'green', shape: 'rounded', radius: 8, headingFont: 'Playfair Display', textFont: 'Manrope', motion: 'basic', floating: false, glass: false },
  sunset: { pack: 'none', brand: 'orange', shape: 'circle', radius: 12, headingFont: 'Unbounded', textFont: 'Golos Text', motion: 'enhanced', floating: true, glass: false },
  berry: { pack: 'none', brand: 'pink', shape: 'circle', radius: 20, headingFont: 'Comfortaa', textFont: 'Nunito', motion: 'enhanced', floating: true, glass: true },
  graphite: { pack: 'none', brand: 'default', shape: 'rounded', radius: 4, headingFont: 'Oswald', textFont: 'IBM Plex Sans', motion: 'basic', floating: false, glass: false },
};
delete PRESETS.default.preset;
export const MOTION_OPTIONS = ['off', 'basic', 'enhanced'];
export const PRESET_OPTIONS = [...Object.keys(PRESETS), 'custom'];

const COOKIE = 'baseui-theme';
export function loadTheme() {
  try {
    const m = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`));
    return { ...DEFAULT, ...(m ? JSON.parse(decodeURIComponent(m.slice(COOKIE.length + 1))) : {}) };
  } catch { return { ...DEFAULT }; }
}
export function saveTheme(theme) {
  try { document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(theme))}; max-age=31536000; path=/; SameSite=Lax`; } catch { /* cookies unavailable */ }
}

// [token suffix, px]: the radius tokens and the size each has at the scale of 1
const RADII = [['sm', 4], ['md', 6], ['lg', 8], ['custom-10', 10], ['xl', 12], ['custom-14', 14], ['2xl', 16], ['custom-20', 20], ['3xl', 24], ['custom-28', 28], ['4xl', 32]];
const GEIST = 'var(--font-geist,"Geist"), system-ui, -apple-system, "Segoe UI", sans-serif';
const loadFont = (name, weights) => {
  if (weights == null || document.querySelector(`link[data-font="${name}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.dataset.font = name;
  link.href = `https://fonts.googleapis.com/css2?family=${name.replace(/ /g, '+')}${weights ? `:wght@${weights}` : ''}&display=swap`;
  document.head.append(link);
};
const family = (name, weights) => (weights == null ? GEIST : `"${name}", system-ui, -apple-system, "Segoe UI", sans-serif`);

// White or near-black text, whichever reads better on the brand color: it becomes Extensions-Text-and-Icon-OnBrand.
function onColor(css) {
  const probe = document.createElement('span');
  probe.style.color = css; document.body.append(probe);
  const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number);
  probe.remove();
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) > 0.4 ? '#171717' : '#ffffff';
}

export function applyTheme(t) {
  const root = document.documentElement;
  const set = (k, v) => (v == null ? root.style.removeProperty(k) : root.style.setProperty(k, v));
  // a theme pack (Astryx's themes) brings its own colors, radius scale and fonts: the settings below do not apply to them
  const packed = t.pack && PACKS[t.pack];
  if (packed) installPack(document, t.pack);
  if (packed) root.dataset.pack = t.pack;
  else delete root.dataset.pack;
  const brand = packed ? null : t.brand === 'custom' ? t.brandColor : BRANDS[t.brand];
  set('--baseui-Background-Brand', brand);
  set('--baseui-Background-Brand-Hover', brand && `color-mix(in srgb, ${brand} 88%, black)`);
  set('--baseui-Extensions-Text-and-Icon-OnBrand', brand && onColor(brand));
  root.dataset.shape = t.shape;
  const k = packed ? 1 : t.radius / DEFAULT.radius;
  // the radius tokens follow --baseui-radius-scale in CSS; a browser without round() gets every value set here
  const scaled = CSS.supports('width', 'round(1px, 1px)');
  set('--baseui-radius-scale', k === 1 ? null : String(k));
  for (const [name, n] of RADII) set(`--baseui-radius-${name}`, scaled || k === 1 ? null : `${Math.round(Number(n) * k * 2) / 2}px`);
  const head = HEADLINE_FONTS[t.headingFont], text = TEXT_FONTS[t.textFont];
  if (!packed) { loadFont(t.headingFont, head); loadFont(t.textFont, text); }
  set('--baseui-Typography-Headline-Font-Family', packed ? null : family(t.headingFont, head));
  set('--baseui-Typography-Font-Family', packed ? null : family(t.textFont, text));
  root.dataset.motion = t.motion; root.dataset.floating = t.floating ? 'on' : 'off'; root.dataset.glass = t.glass ? 'on' : 'off';
}

/** Applies the stored theme now and again when the light/dark theme changes (the brand text color depends on it). */
export function startTheme() {
  const run = () => applyTheme(loadTheme());
  run();
  new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
