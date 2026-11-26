// The Dungeons category (example/dungeons-core.js): the filters of the catalog and of the loot, the price and the set, on the data the factory prepared.
import { describe, expect, test } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { GAME_STAGES, gameStageFor, filterDungeons, filterLoot, lootQueryFor, priceText, tierText, requestText } from '../example/dungeons-core.js';

const data = JSON.parse(readFileSync(join(process.cwd(), 'project/overgear/example/assets/dungeons/catalog.json'), 'utf8'));
const guide = JSON.parse(readFileSync(join(process.cwd(), 'project/overgear/example/assets/dungeons/guide.json'), 'utf8'));
const { dungeons } = data;

describe('the catalog', () => {
  test('every dungeon has art, a level range and a price', () => {
    expect(dungeons.length).toBe(29);
    for (const d of dungeons) { expect(existsSync(join(process.cwd(), 'project/overgear/example/assets/dungeons', d.image))).toBe(true); expect(d.levelRange).toBeTruthy(); expect(d.priceFrom).toBeGreaterThan(0); }
  });
  test('the stages split the dungeons by their starting level, and every dungeon is in one', () => {
    const counts = Object.fromEntries(GAME_STAGES.slice(1).map((s) => [s.value, filterDungeons(dungeons, '', '', '', s.value).length]));
    expect(counts.early + counts.mid + counts.end).toBe(dungeons.length);
    expect(gameStageFor({ levelRange: '13–18' })).toBe('early');
    expect(gameStageFor({ levelRange: '30–46' })).toBe('mid');
    expect(gameStageFor({ levelRange: '60' })).toBe('end');
  });
  test('the search finds a dungeon by its name and by the one that drops an item', () => {
    expect(filterDungeons(dungeons, 'deadmines', '', '').map((d) => d.id)).toContain('the-deadmines');
    const boss = dungeons[0].items[0].from;
    expect(filterDungeons(dungeons, boss, '', '').map((d) => d.id)).toContain(dungeons[0].id);
    expect(filterDungeons(dungeons, 'no such dungeon at all', '', '')).toEqual([]);
  });
  test('a World Tour set narrows the catalog by the level tier and the faction', () => {
    const tier = data.tiers[0];
    const inTier = filterDungeons(dungeons, '', tier, '');
    expect(inTier.length).toBeGreaterThan(0);
    for (const d of inTier) expect(d.sets.some((s) => s.tier === tier)).toBe(true);
    expect(filterDungeons(dungeons, '', tier, 'horde').length).toBeLessThanOrEqual(inTier.length);
  });
});

describe('the loot and the words', () => {
  const d = dungeons[0];
  test('the loot is filtered by the search, the slot, the type and the source', () => {
    const slot = d.items[0].slot;
    expect(filterLoot(d.items, '', slot, '').every((i) => i.slot === slot)).toBe(true);
    expect(filterLoot(d.items, d.items[0].name, '', '').map((i) => i.id)).toContain(d.items[0].id);
    expect(filterLoot(d.items, '', '', '', d.items[0].from).every((i) => i.from === d.items[0].from)).toBe(true);
  });
  test('a search that names the dungeon is not a search of its loot', () => {
    expect(lootQueryFor(d, d.name.slice(0, 5))).toBe('');
    expect(lootQueryFor(d, 'bracers')).toBe('bracers');
  });
  test('the price is a currency and the set says its levels', () => {
    expect(priceText({ priceFrom: 20.04, currency: 'USD' })).toBe('$20.04');
    expect(tierText({ sets: [{ tier: '14-20', faction: 'alliance' }] })).toBe('World Tour: levels 14–20');
    expect(tierText({ sets: [] })).toBe('Single dungeon run');
  });
  test('every guide is of a dungeon of the catalog', () => {
    for (const id of Object.keys(guide.guides)) expect(dungeons.map((x) => x.id)).toContain(id);
  });
  test('the run request names the dungeon, the character, the method and the start', () => {
    const text = requestText({ dungeon: 'the-deadmines', region: 'EU', faction: 'Alliance', realm: 'PvE', level: '20', method: 'Self-play — I play', time: '17 Nov, 19:00', notes: '' }, dungeons);
    expect(text).toContain('The Deadmines');
    expect(text).toContain('EU / Alliance / PvE, level 20');
    expect(text).toContain('Preferred start: 17 Nov, 19:00');
  });
});
