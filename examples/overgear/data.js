// Mock data of the Overgear example: games, offers, sellers, reviews, questions. Nothing here is real: prices, names and numbers are invented.
import { rng, seedOf } from './util.js';

export const CATEGORIES = ['All games', 'World of Warcraft', 'Action RPG', 'MMO', 'Shooters', 'Other'];

const g = (slug, name, category, tone) => ({ slug, name, category, tone });
export const GAMES = [
  g('wow', 'World of Warcraft', 'World of Warcraft', 'blue'), g('diablo-4', 'Diablo 4', 'Action RPG', 'red'), g('path-of-exile-2', 'Path of Exile 2', 'Action RPG', 'orange'),
  g('last-epoch', 'Last Epoch', 'Action RPG', 'pink'), g('lost-ark', 'Lost Ark', 'MMO', 'blue-light'), g('ffxiv', 'Final Fantasy XIV', 'MMO', 'green'),
  g('throne-and-liberty', 'Throne and Liberty', 'MMO', 'orange'), g('new-world', 'New World', 'MMO', 'green'), g('eso', 'Elder Scrolls Online', 'MMO', 'blue'),
  g('cs2', 'Counter-Strike 2', 'Shooters', 'orange'), g('valorant', 'Valorant', 'Shooters', 'red'), g('apex', 'Apex Legends', 'Shooters', 'red'),
  g('overwatch-2', 'Overwatch 2', 'Shooters', 'orange'), g('destiny-2', 'Destiny 2', 'Shooters', 'blue-light'), g('fortnite', 'Fortnite', 'Shooters', 'pink'),
  g('league', 'League of Legends', 'Other', 'blue'), g('dota-2', 'Dota 2', 'Other', 'red'), g('genshin', 'Genshin Impact', 'Other', 'blue-light'),
  g('rust', 'Rust', 'Other', 'orange'), g('escape-from-tarkov', 'Escape from Tarkov', 'Other', 'green'), g('ea-fc', 'EA Sports FC', 'Other', 'green'),
  g('wuthering-waves', 'Wuthering Waves', 'Other', 'pink'), g('hearthstone', 'Hearthstone', 'Other', 'orange'), g('monster-hunter', 'Monster Hunter Wilds', 'Other', 'green'),
];
export const gameOf = (slug) => GAMES.find((x) => x.slug === slug);

export const WOW_VERSIONS = ['Midnight', 'Forever', 'TBC Anniversary', 'Classic Era', 'Season of Discovery', 'MoP Classic'];
export const SERVICES = [
  { id: 'hot', label: 'Hot offers' }, { id: 'gold', label: 'WoW Gold' }, { id: 'raids', label: 'Raids' }, { id: 'mythic', label: 'Mythic+ Dungeons' },
  { id: 'leveling', label: 'Leveling' }, { id: 'boost', label: 'Character Boost' }, { id: 'pvp', label: 'PvP' }, { id: 'delves', label: 'Delves' },
  { id: 'achievements', label: 'Achievements' }, { id: 'collectibles', label: 'Collectibles' },
];

const o = (id, service, title, price, eta, bullets, badge, rating = 4.9, reviews = 100) => ({ id, game: 'wow', service, title, price, eta, bullets, badge, rating, reviews });
export const OFFERS = [
  o('venomous-abyss-heroic', 'raids', 'Venomous Abyss Heroic', 89, '3 hours', ['8/8 Heroic with Ahead of the Curve', 'Done in 3 hours', 'Piloted or self-play'], 'Hot Offer', 4.9, 412),
  o('mythic-plus-bundle', 'mythic', 'Mythic+ Bundle', 149, '1 day', ['3+1, 6+2 and 9+3 bundles', 'Up to 311 item level loot', 'Choose your keystone level'], 'Bundle', 4.8, 268),
  o('kithix', 'raids', 'Unbinding of Kith’ix', 24, '15 minutes', ['Cleared in 15 minutes', 'All loot is yours', 'Any difficulty'], 'Hot Offer', 5.0, 180),
  o('power-leveling', 'leveling', 'Power Leveling to 90', 119, '7 hours', ['Full AFK on self-play', '90 in 7 hours, 4 hours with Express', 'Gold and gear kept'], undefined, 4.9, 530),
  o('abyss-kithix-grotto', 'raids', '[10/10] Abyss + Kith’ix + Grotto', 168, '5 hours', ['Three raids in one run', 'A free Tidebound Grotto', 'All bosses, all loot'], 'Bundle', 4.9, 97),
  o('ulatek', 'raids', 'Ula’tek', 59, '2 days', ['Any difficulty', 'Ahead of the Curve', 'Cutting Edge and mount'], undefined, 4.8, 64),
  o('hallows-end', 'achievements', 'Hallow’s End Achievements', 19, '1 day', ['“Hallowed Be Thy Name” done', 'All seasonal achievements', 'No account sharing'], 'Hot Offer', 4.9, 142),
  o('tidebound-grotto', 'delves', 'Tidebound Grotto', 15, '15 minutes', ['Done in 15 minutes', 'Any tier', 'Every reward'], 'Sale', 4.9, 207),
  o('arena-2400', 'pvp', 'Arena 2400 rating', 189, '2 days', ['Played by a Gladiator', '2v2 or 3v3', 'Seasonal rewards'], undefined, 4.7, 88),
  o('rated-bg', 'pvp', 'Rated Battlegrounds 1800', 79, '1 day', ['Up to 1800 rating', 'Honor and conquest', 'Self-play available'], 'Seasonal', 4.8, 56),
  o('character-boost', 'boost', 'Character Boost to 90', 69, '3 hours', ['Gear and gold included', 'Choose class and spec', 'Ready for raids'], 'Save More', 4.9, 301),
  o('mount-collector', 'collectibles', 'Rare Mount Collection', 139, '3 days', ['Five rare mounts', 'Drop chances are ours', 'Your name stays private'], undefined, 4.8, 73),
  o('mythic-10-timed', 'mythic', 'Mythic+10 Timed', 34, '30 minutes', ['Timed with the key you choose', 'Any dungeon', 'Loot goes to you'], 'Sale', 4.9, 410),
  o('reputation', 'achievements', 'Renown and Reputation', 49, '2 days', ['Max renown', 'All factions', 'Safe and slow'], undefined, 4.7, 39),
];
export const offerOf = (id) => OFFERS.find((x) => x.id === id);

export const REGIONS = ['EU', 'US'];
export const REALMS = { EU: ['Draenor', 'Tarren Mill', 'Silvermoon', 'Kazzak'], US: ['Area 52', 'Illidan', 'Stormrage', 'Tichondrius'] };
export const FACTIONS = ['Alliance', 'Horde'];

const names = ['GoldHarbor', 'MoonMerchant', 'FastTrade', 'NightOwlGold', 'RealmRunner', 'SilverQuill', 'AzerothBank', 'DragonVault', 'CoinSmith', 'LootLine'];
export const SELLERS = names.map((name, i) => {
  const r = rng(seedOf(name));
  return { id: name.toLowerCase(), name, orders: r.int(800, 24000), rating: 4.5 + r.int(0, 5) / 10, online: i % 3 !== 2, stock: r.int(2, 90) * 100, per: +(1.2 + r.int(0, 60) / 100).toFixed(2), eta: r.pick([5, 10, 15, 30]) };
});

export const REVIEWS = [
  ['Mark T.', 'Cleared the raid in under an hour. The booster talked to me the whole time'],
  ['Sofia R.', 'I was nervous about the account, but everything was done on self-play. Smooth'],
  ['Daniel K.', 'Gold came in four minutes. Support answered my question at 3 am'],
  ['Yuki M.', 'Fair price, and a refund the same day when I changed the date'],
  ['Ahmed S.', 'Third order here. Never a surprise'],
  ['Elena V.', 'My Mythic+ bundle was done a day early'],
  ['Oliver P.', 'Clear steps, quick start, no pressure'],
  ['Chen L.', 'Bought a mount run. Got three mounts, not one'],
];

export const FAQ = [
  ['What is boosting?', 'A pro player completes the content for you, or plays with you, and you get the rewards. You choose the service, the date and how it is played'],
  ['Is it safe?', 'Orders are played by verified boosters. You can choose self-play, where you keep control of the character, and we never ask for more than we need'],
  ['How fast does it start?', 'Most orders start within an hour of payment. The estimate on every offer is the usual time to finish, not to start'],
  ['Can I get a refund?', 'Yes. If the order is not started or not completed as described, the money is returned to the card or the wallet it came from'],
  ['Why Overgear?', 'Fixed prices, a guarantee on every order, 24/7 support and more than two million finished orders'],
];

export const PAYMENTS = ['Mastercard', 'Visa', 'PayPal', 'Apple Pay', 'Google Pay', 'Stripe', 'SEPA'];
export const money = (n) => `$${(+n).toFixed(2)}`;
export const SEED_ORDERS = [
  { id: 'OG-482913', date: Date.now() - 86400000 * 9, status: 'Completed', items: [{ title: 'Venomous Abyss Heroic', qty: 1, price: 89 }], total: 89 },
  { id: 'OG-479221', date: Date.now() - 86400000 * 31, status: 'Completed', items: [{ title: 'WoW Gold, 500K', qty: 1, price: 24.5 }], total: 24.5 },
];
