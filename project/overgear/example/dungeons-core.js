// The Dungeons category of WoW Forever (dungeons.jsx): what a dungeon is, how the catalog is filtered, and how its price and its set are written. The data is assets/dungeons/catalog.json
// and guide.json, prepared by the factory; the starting prices and the counts are fixtures, not live data.

const contains = (text, query) => String(text).toLowerCase().includes(query.trim().toLowerCase());

export const GAME_STAGES = [
  { value: 'all', label: 'All', description: 'All dungeon starting levels' },
  { value: 'early', label: 'Lv. 13–29', description: 'Dungeon starting levels 13–29' },
  { value: 'mid', label: 'Lv. 30–49', description: 'Dungeon starting levels 30–49' },
  { value: 'end', label: 'Lv. 50–60', description: 'Dungeon starting levels 50–60' },
];

/** The browsing group of a dungeon: its starting level of the catalog, not a requirement to enter. */
export function gameStageFor(dungeon) {
  const start = Number.parseInt(dungeon.levelRange, 10);
  return start < 30 ? 'early' : start < 50 ? 'mid' : 'end';
}

/** The dungeons that fit the stage, the search (a dungeon, an item or the one it drops from) and the World Tour set (by level tier and faction). */
export function filterDungeons(dungeons, query, tier, faction, stage = 'all') {
  return dungeons.filter((d) => (stage === 'all' || gameStageFor(d) === stage)
    && (!query.trim() || contains(d.name, query) || d.items.some((i) => contains(i.name, query) || contains(i.from, query)))
    && (!tier || d.sets.some((s) => s.tier === tier && (!faction || s.faction === faction))));
}

/** The loot that fits the search, the slot, the type and the source. */
export function filterLoot(items, query, slot, type, source = '') {
  return items.filter((i) => (!query.trim() || contains(i.name, query) || contains(i.from, query)) && (!slot || i.slot === slot) && (!type || i.type === type) && (!source || i.from === source));
}

/** A search that names the dungeon itself is not a search of its loot. */
export const lootQueryFor = (dungeon, query) => (contains(dungeon.name, query) ? '' : query.trim());
export const priceText = (d) => new Intl.NumberFormat('en-US', { style: 'currency', currency: d.currency }).format(d.priceFrom);
export const tierText = (d) => {
  const tiers = [...new Set(d.sets.map((s) => s.tier))];
  return tiers.length ? `World Tour: levels ${tiers.map((t) => t.replace('-', '–')).join(' / ')}` : 'Single dungeon run';
};

/** The words of a run request to discuss with support. */
export function requestText(f, dungeons) {
  const name = dungeons.find((d) => d.id === f.dungeon)?.name ?? 'World Tour — dungeon set';
  return `I'd like to arrange ${name}.\n${f.region} / ${f.faction} / ${f.realm}, level ${f.level}.\nMethod: ${f.method}.\nPreferred start: ${f.time}.\n${f.notes ? `Notes: ${f.notes}\n` : ''}\nPlease confirm the start time, total price, group setup, quest preparation and entrance/summon plan before I book.`;
}
