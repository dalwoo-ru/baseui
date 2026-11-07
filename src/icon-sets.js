// The icon sets an Icon can draw from, and the way a name is found in a set.
//
// `base` is the catalog the components are made with (lib/line-*.js, lib/solid-*.js: function components). The others are open-source libraries built by tools/icons/build-sets.mjs
// into lib/icons/<id>.js, one module per set, loaded the first time the set is used. The module holds the inside of the svg of every icon; the Icon puts the svg tag round it.
//
// What a set can do is in `can`, so a control of the Icon docs is disabled where the set cannot (rule: a setting a set does not have is shown, off):
//   weight  'stroke'  the stroke width of the icon (1 to 2.5), 'style' a style of the set that is the nearest to it (thin, light, regular, bold), false the set has one weight
//   filled  the set has a solid version of its icons (not of all of them)
import { nearest, indexOf, MIN_SCORE } from './icon-match.js';

export const BASE_SET = 'base';
/** The sets, in the order of the switch. */
export const ICON_SETS = [
  { id: 'base', label: 'Base', license: 'built-in', url: '', can: { weight: 'stroke', filled: true } },
  { id: 'lucide', label: 'Lucide', license: 'ISC', url: 'https://lucide.dev', can: { weight: 'stroke', filled: false } },
  { id: 'tabler', label: 'Tabler', license: 'MIT', url: 'https://tabler.io/icons', can: { weight: 'stroke', filled: true } },
  { id: 'phosphor', label: 'Phosphor', license: 'MIT', url: 'https://phosphoricons.com', can: { weight: 'style', filled: true } },
  { id: 'hugeicons', label: 'Hugeicons', license: 'MIT', url: 'https://hugeicons.com', can: { weight: 'stroke', filled: false, strokeScale: 0.75 } },
  { id: 'material', label: 'Material Symbols', license: 'Apache-2.0', url: 'https://fonts.google.com/icons', can: { weight: false, filled: true } },
];
export const ICON_SET_OPTIONS = ICON_SETS.map((s) => s.id);
export const iconSetOf = (id) => ICON_SETS.find((s) => s.id === id) || ICON_SETS[0];

/** The style of Phosphor that is the nearest to a stroke width (the stroke of the other sets is 1 to 2.5, 2 is the standard). */
export const phosphorStyle = (stroke) => (stroke <= 1.25 ? 'thin' : stroke <= 1.75 ? 'light' : stroke <= 2.25 ? 'regular' : 'bold');

const loading = {};
const loaded = {};
/** The data of a set (`{ viewBox, kind, line, filled?, styles? }`), loaded once; the promise resolves to null for the base set. */
export function loadIconSet(id) {
  if (id === BASE_SET) return Promise.resolve(null);
  loading[id] ||= import(/* @vite-ignore */ new URL(`../lib/icons/${id}.js`, import.meta.url).href).then((m) => (loaded[id] = prepare(m.default)));
  return loading[id];
}
export const iconSetLoaded = (id) => loaded[id] || null;
const prepare = (data) => {
  data.names = Object.keys(data.line);
  data.index = indexOf(data.names);
  data.found = new Map();
  return data;
};

// Names a product has chosen by hand, over the match by the words: { set: { 'ShoppingCart01': 'cart' } } (tools/icons/switch.mjs writes the file a product imports)
const overrides = {};
export function registerIconMap(map) {
  for (const [set, names] of Object.entries(map)) overrides[set] = { ...overrides[set], ...names };
}

/** The name in a set for the name of an icon: the same name, a name the product has chosen, else the nearest by its words. Null when nothing is near enough. */
export function resolveIconName(data, setId, name) {
  if (name in data.line) return name;
  const own = overrides[setId]?.[name];
  if (own && own in data.line) return own;
  if (!data.found.has(name)) {
    const [best] = nearest(name, data.names, data.index, 1);
    data.found.set(name, best && best.score >= MIN_SCORE ? best.name : null);
  }
  return data.found.get(name);
}
