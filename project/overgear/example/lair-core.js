// WoW Forever Onyxia's Lair: the offer, its prices and its copy, as the factory captured them from the live page on 2026-10-28.
// The core of the page, apart from its markup (lair.jsx), so a test can hold the price: the EU prices are in euros and shown in dollars, Remote adds a share of the whole order,
// and the lines of the quote always add up to its total. Prices, ratings and counts are fixtures, not live data.

const ASSETS = './assets/lair';
export const asset = (name) => `${ASSETS}/${name}`;

/** The live page stores the EU prices in euros and shows them in dollars at this rate (339 euros are 377.99 dollars). */
export const EUR_TO_USD = 1.115;
const PRICES = {
  eu: { base: 339, head: 99, attunement: 58.99, stream: 10 },
  us: { base: 439, head: 100, attunement: 67.99, stream: 10 },
};
/** Remote control adds 5% of the whole order, the add-ons included. */
const REMOTE = 0.05;
const BASE_ETA_HOURS = 168;
const ATTUNEMENT_ETA_HOURS = 6;

export const round = (n) => Math.round(n * 100) / 100;

/** The groups of options, in the order of the buyer study. `multi` keeps a list, the others one value. */
export const GROUPS = [
  { id: 'region', label: 'Region', options: [{ value: 'eu', label: 'EU' }, { value: 'us', label: 'US' }] },
  {
    id: 'method', label: 'Boost method',
    options: [
      { value: 'piloted', label: 'Piloted', description: 'A booster plays your character while you’re away, over a secure VPN' },
      { value: 'self-play', label: 'Self-play', description: 'You play and join our team in-game. No account sharing' },
      { value: 'remote', label: 'Remote', description: 'A booster connects to your PC. No login shared, and you can watch' },
    ],
  },
  {
    id: 'head', label: 'Head of Onyxia priority',
    options: [
      { value: 'not-required', label: 'Not required', description: 'The Head of Onyxia is not part of the order' },
      { value: 'required', label: 'Required', description: 'If the Head of Onyxia drops during your run, it goes to you' },
    ],
  },
  {
    id: 'extras', label: 'Additional options', multi: true,
    options: [
      { value: 'attunement', label: 'Onyxia’s Lair attunement', icon: asset('attunement.webp'), description: 'Unlocks the raid. Skip it if you are already attuned' },
      { value: 'stream', label: 'Live stream', icon: asset('live-stream.webp'), description: 'Watch your run privately. Piloted only' },
    ],
    // the live stream is for the piloted run only
    available: (c) => (c.method === 'piloted' ? ['attunement', 'stream'] : ['attunement']),
  },
];
export const [REGION, METHOD, HEAD, EXTRAS] = GROUPS;
export const DEFAULTS = { region: 'eu', method: 'piloted', head: 'not-required', extras: [] };

export const chosen = (config, group) => {
  const v = config[group.id];
  return Array.isArray(v) ? v : v === undefined || v === '' ? [] : [v];
};
export function select(config, group, value, on = true) {
  if (!group.multi) return { ...config, [group.id]: value };
  const rest = chosen(config, group).filter((v) => v !== value);
  return { ...config, [group.id]: on ? [...rest, value] : rest };
}

/** The quote of a configuration: the total in dollars, the lines that add up to it, and the hours of the run. */
export function quote(c) {
  const region = c.region === 'us' ? 'us' : 'eu';
  const p = PRICES[region];
  const extras = Array.isArray(c.extras) ? c.extras : [];
  /** @type {[string, number][]} */
  const parts = [['Onyxia’s Lair run', p.base]];
  if (c.head === 'required') parts.push(['Head of Onyxia priority', p.head]);
  if (extras.includes('attunement')) parts.push(['Onyxia’s Lair attunement', p.attunement]);
  if (extras.includes('stream') && c.method === 'piloted') parts.push(['Live stream', p.stream]);
  const subtotal = parts.reduce((s, [, a]) => s + a, 0);
  if (c.method === 'remote') parts.push(['Remote control, +5%', subtotal * REMOTE]);
  // each line is the change in the rounded dollar total, so the lines always add up to the total
  const usd = (n) => round(region === 'eu' ? n * EUR_TO_USD : n);
  /** @type {{ label: string, amount: number }[]} */
  const lines = [];
  let running = 0;
  for (const [label, amount] of parts) {
    lines.push({ label, amount: round(usd(running + amount) - usd(running)) });
    running += amount;
  }
  return { total: usd(running), lines, etaHours: BASE_ETA_HOURS + (extras.includes('attunement') ? ATTUNEMENT_ETA_HOURS : 0) };
}

/** What choosing a value costs: the change in the total against the default of the group (a choice), or the cost of the extra itself. */
export function optionDelta(config, group, value) {
  const base = !group.multi ? select(config, group, DEFAULTS[group.id]) : select(config, group, value, false);
  return round(quote(select(base, group, value)).total - quote(base).total);
}

/** Drops the values the configuration no longer offers, and says what it dropped. */
export function normalize(config) {
  let next = { ...config };
  const removed = [];
  for (const group of GROUPS) {
    const offered = group.available?.(next);
    if (!offered) continue;
    for (const value of chosen(next, group).filter((v) => !offered.includes(v))) {
      removed.push({ group: group.id, value });
      next = group.multi ? select(next, group, value, false) : select(next, group, offered[0]);
    }
  }
  return { config: next, removed };
}

/** A total with its cents and the thousands grouped, as the store writes it ($2,065.17); `trim` drops ".00" of a price difference. */
export function usd(amount, trim = false) {
  const abs = Math.abs(amount);
  const text = (trim && Number.isInteger(abs) ? String(abs) : abs.toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${amount < 0 ? '−' : ''}$${text}`;
}
export const deltaLabel = (delta, zero = 'No extra cost') => (delta === 0 ? zero : `${delta > 0 ? '+' : '−'}${usd(Math.abs(delta), true)}`);

/** "7 days 6 hours" for a number of hours. */
export function eta(hours) {
  const d = Math.floor(hours / 24);
  const h = hours % 24;
  return [d && `${d} day${d > 1 ? 's' : ''}`, h && `${h} hour${h > 1 ? 's' : ''}`].filter(Boolean).join(' ');
}

export const summary = (c) => [
  REGION.options.find((o) => o.value === c.region)?.label, METHOD.options.find((o) => o.value === c.method)?.label,
  c.head === 'required' && 'Head priority', ...chosen(c, EXTRAS).map((v) => EXTRAS.options.find((o) => o.value === v)?.label),
].filter(Boolean).join(' · ');

export const ART = { cutout: asset('onyxia-cutout.webp'), head: asset('onyxia-head.webp') };

export const WHY_US = [
  { title: 'Zero-Ban Protocol', text: 'Manual boosting only. Smart VPN routes. No bots or cheats', icon: asset('zeroban.svg') },
  { title: 'Fair Price Promise', text: 'We don’t race to the bottom: pay for results, not shortcuts', icon: asset('hot-deal.svg') },
  { title: 'Verified Pros Only', text: 'ID-checked, skill-tested. Top-ranked, including world-first guild members', icon: asset('rank.svg') },
  { title: '24/7 Human Support', text: 'Live chat with agents. Instant updates', icon: asset('customer-service.svg') },
];

export const REVIEWS = [
  { text: 'Super fast and pleasure to work with', name: 'Bushmasta24' },
  { text: 'Booster was super wonderful and helpful, really great service', name: 'Crimsontabbyscarer' },
  { text: 'Very fast and friendly service', name: 'Garnethailchill' },
];

export const FAQ = [
  ['How do I enter Onyxia’s Lair in WoW Forever?', 'Onyxia’s Lair sits in Dustwallow Marsh, on the southern side of Kalimdor. The carry needs a level 60 character. If your character is not attuned yet, add the attunement to your order'],
  ['What level is required for Onyxia’s Lair in WoW Forever?', 'Level 60. Onyxia is a 40-player raid tuned for max-level characters only, so your character needs to be at the cap before the run. If it is not there yet, our leveling service gets you raid-ready first, and the raid run can follow right after'],
  ['How long does the Onyxia’s Lair raid take in WoW Forever?', 'A clean run takes well under an hour once the trash is down, since there is only one boss to kill. Most of the wall clock on a pug attempt goes into filling the roster and re-explaining phase two, which is exactly the part this service removes'],
  ['Is the Head of Onyxia guaranteed?', 'The Head drops by chance. With Head priority on, the Head goes to you whenever it drops during your run. Without it, the Head is not part of the order'],
];

/** How it works as data: the steps numbered with the result last, and the route's line through the waypoints (a 1000-wide box, one per column centre, low and high by turns). */
export function journeyItems(steps, result) {
  return [...steps.map((s, i) => ({ ...s, n: i + 1, result: false, tone: 'step' })), { ...result, n: steps.length + 1, result: true, tone: result.chance ? 'chance' : 'gold' }];
}
export function routeLine(count, top, drop) {
  const points = Array.from({ length: count }, (_, i) => ({ x: ((i + 0.5) / count) * 1000, y: top + (i % 2 ? 0 : drop) }));
  const leg = (a, b) => { const d = (b.x - a.x) * 0.45; return `C ${a.x + d} ${a.y}, ${b.x - d} ${b.y}, ${b.x} ${b.y}`; };
  const [first] = points;
  const line = [`M ${Math.round(first.x * 0.3)} ${first.y} L ${first.x} ${first.y}`, ...points.slice(1, -1).map((p, i) => leg(points[i], p))];
  const a = points.at(-2);
  const b = points.at(-1);
  return { points, line: line.join(' '), last: `M ${a.x} ${a.y} ${leg(a, b)}` };
}
