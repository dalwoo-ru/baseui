// The words of the system, and what a request about a product may change. One source: tools/build/constitution.mjs writes it into CONSTITUTION.md and AGENTS.md.
// A word here means this and nothing else, in a request, in a prop, in a changelog: when a word could mean two things, the one below wins.

/** [term, what it is, what it is not]. `not` can be empty. */
export const VOCABULARY = [
  ['pressed', 'the state of a toggle (`Token pressed`, `aria-pressed`): it is on or off, in the dark theme a white fill', 'selected'],
  ['selected', 'one choice out of a set: a Radio, an item of a Segmented Control, a row of a Select Input', 'a highlight'],
  ['current', 'the page or the step where the person is now (breadcrumbs, a step of a flow, the tab of a page)', ''],
  ['highlighted', 'a row of a list that the pointer or the arrow keys are on now (`data-highlighted`): short-lived, it is not data', 'pressed or selected'],
  ['active', 'not used: it has meant pressed, selected, current and highlighted, so say which', ''],
  ['tag, badge', '`Badge`: a label that is not interactive; the tag bar is a row of badges', 'a toggle'],
  ['toggle, token', '`Token`: an interactive pill-like button that can be pressed; "chip" is its old name', 'a badge'],
  ['rounded', 'soft corners: the radius of the scale (`sm` to `4xl`), it follows the theme radius', 'full rounded'],
  ['full rounded', 'the corners are `radius-full`: a long element ends in half a circle, a square one is a circle; the value of the `shape` prop is `full`; say "full rounded", not "pill" or "circle"', 'rounded'],
  ['square', 'no corners (`radius-none`)', ''],
  ['block', 'a card or a section of a page: what a gap of the page is between', ''],
  ['column', 'one of the two columns of a page (`Split`): the main one and the one beside it', ''],
];

/**
 * What a request about a project may change, from the lowest level up. Take the lowest level that does the request.
 * Each step is a line of AGENTS.md.
 */
export const PRODUCT_LADDER = [
  'A request about a project (a product built on baseui, in `project/<id>/`) is met at the lowest level that does it: 1. the project itself, its markup and CSS; 2. a new optional prop or class hook of baseui whose default is the old behavior (`panelClassName`, `size`); 3. a changed default or behavior of a shared component, only when the person asks for it or it is a bug',
  'When a request about a project needs level 3, say it in the first line of the answer ("this changes baseui: …") and mark the entry of the changelog as shared',
  'A word of the vocabulary means what the vocabulary says; when a request uses a word that could mean two things, or one that the vocabulary does not use (active), say in the first line what you took it to mean',
];

export const VOCABULARY_LINES = VOCABULARY.map(([term, means, not]) => `**${term}**: ${means}${not ? `; not ${not}` : ''}`);
