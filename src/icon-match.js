// Matching an icon name to the nearest name of another icon set, by the words of the names alone (no table of synonyms):
// `ShoppingCart01` (the built-in catalog) → `shopping-cart` (Lucide), `ShoppingCart01` (HugeIcons), `shopping_cart` (Material).
// The words of a name are cut at the capitals, digits, dashes and underscores; the numbers, the sizes and the words of a style (01, lg, outline, icon) are dropped, so they cannot decide.
// A name scores 1 when its words are the words of the other, in any order (`AlertTriangle` = `triangle-alert`), and less for a word that is part of another (`search` ~ `search-lg`) or nearly the same (`setting` ~ `settings`).

const NOISE = new Set(['icon', 'icons', 'outline', 'outlined', 'solid', 'filled', 'fill', 'line', 'regular', 'xs', 'sm', 'md', 'lg', 'xl']);

/** The words of an icon name. */
export function words(name) {
  return String(name)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[^A-Za-z]+/g, ' ')
    .toLowerCase()
    .split(' ')
    .filter((w) => w && !NOISE.has(w));
}

const lev = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const next = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = next;
    }
  }
  return row[b.length];
};
/** How much two words are the same: 1 equal, 0.85 one begins the other, up to 0.7 a few letters apart, else 0. */
export function wordScore(a, b) {
  if (a === b) return 1;
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  if (s.length >= 3 && l.startsWith(s)) return 0.85;
  const ratio = 1 - lev(a, b) / Math.max(a.length, b.length);
  return ratio >= 0.75 ? ratio * 0.7 : 0;
}

/** How much two lists of words are the same, 0 to 1: every word finds its best word in the other list. */
export function score(a, b) {
  if (!a.length || !b.length) return 0;
  const side = (x, y) => x.reduce((sum, w) => sum + Math.max(...y.map((v) => wordScore(w, v))), 0);
  return (side(a, b) + side(b, a)) / (a.length + b.length);
}

/**
 * The names of a set that are nearest to `name`, best first: [{ name, score }]. `names` are the names of the set; `index` is the list of their words (made once with `indexOf`).
 * A name with the same words wins; then the one with fewer words (`search` before `search-lg`), then the shorter one.
 */
export function nearest(name, names, index = indexOf(names), limit = 5) {
  const w = words(name);
  const found = [];
  for (let i = 0; i < names.length; i += 1) {
    const s = score(w, index[i]);
    if (s > 0) found.push({ name: names[i], score: s, extra: index[i].length });
  }
  found.sort((a, b) => b.score - a.score || a.extra - b.extra || a.name.length - b.name.length || (a.name < b.name ? -1 : 1));
  return found.slice(0, limit).map(({ name: n, score: s }) => ({ name: n, score: Math.round(s * 100) / 100 }));
}
export const indexOf = (names) => names.map(words);

/** Below this the match is a guess: the Icon keeps the icon of the built-in set instead, and the tool lists the name for a look. */
export const MIN_SCORE = 0.65;
