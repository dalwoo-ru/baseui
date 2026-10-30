import { useMemo, useState } from '../../src/react.js';
import { Breadcrumbs } from '../../src/components/Breadcrumbs.jsx';
import { Button } from '../../src/components/Button.jsx';
import { Chip } from '../../src/components/Chip.jsx';
import { ChipGroup } from '../../src/components/ChipGroup.jsx';
import { Tabs, TabList, Tab } from '../../src/components/Tabs.jsx';
import { Select } from '../../src/components/Select.jsx';
import { Switch } from '../../src/components/Switch.jsx';
import { Table, proportional } from '../../src/components/Table.jsx';
import { Collapsible, CollapsibleGroup } from '../../src/components/Collapsible.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Card } from '../../src/components/Card.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Pagination } from '../../src/components/Pagination.jsx';
import { NumberInput } from '../../src/components/NumberInput.jsx';
import { RadioGroup } from '../../src/components/Checks.jsx';
import { Slider } from '../../src/components/Slider.jsx';
import { TextField } from '../../src/components/TextField.jsx';
import { Banner } from '../../src/components/Banner.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { useToast } from '../../src/components/Toast.jsx';
import { Bleed } from '../../src/components/Layout.jsx';
import { Navbar } from '../../src/components/MobileNavigation.jsx';
import { go } from './util.js';
import { GAMES, CATEGORIES, OFFERS, SERVICES, SELLERS, REGIONS, REALMS, FACTIONS, FAQ, WOW_VERSIONS, money, gameOf } from './data.js';
import { Page, PageHead, Section, GameTile, OfferTile, Stars } from './ui.jsx';
import { useStore } from './store.jsx';

/** All games, filtered by the category tab of the header and by a name. */
export function Games({ category = 'All games' }) {
  const [q, setQ] = useState('');
  const list = GAMES.filter((g) => (category === 'All games' || g.category === category) && g.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Page>
      <PageHead title={category} />
      <div className="og-stack">
        <TextField type="search" label="Find a game" value={q} onChange={(e) => setQ(e.target.value)} />
        {list.length ? <div className="og-grid og-grid--games">{list.map((g) => <GameTile key={g.slug} game={g} />)}</div> : <Status status="neutral" title="No game found" description="Try another name" actionLabel="Clear search" actionVariant="secondary" onAction={() => setQ('')} />}
      </div>
    </Page>
  );
}

/** The results of the header search: games and services that match. */
export function SearchResults({ q = '' }) {
  const t = q.toLowerCase();
  const games = GAMES.filter((g) => g.name.toLowerCase().includes(t));
  const offers = OFFERS.filter((o) => `${o.title} ${o.bullets.join(' ')}`.toLowerCase().includes(t));
  return (
    <Page>
      <PageHead title={q ? `Results for “${q}”` : 'Search'} meta={`${games.length} games, ${offers.length} offers`} />
      {games.length > 0 && <Section title="Games"><div className="og-grid og-grid--games">{games.map((g) => <GameTile key={g.slug} game={g} />)}</div></Section>}
      {offers.length > 0 && <Section title="Offers"><Bleed className="og-listing"><div className="og-grid og-grid--tiles">{offers.map((o) => <OfferTile key={o.id} offer={o} />)}</div></Bleed></Section>}
      {!games.length && !offers.length && <Status status="neutral" title="Nothing found" description="Check the spelling or try a game name" actionLabel="All games" actionVariant="secondary" onAction={() => go('/games')} />}
    </Page>
  );
}

function ServiceMenu({ current }) {
  return (
    <Card variant="surface" padding={2}>
      <List aria-label="Services">
        {SERVICES.map((s) => (
          <ListItem key={s.id} active={s.id === current} onClick={() => go(s.id === 'gold' ? '/games/wow/gold' : `/games/wow?s=${s.id}`)}>{s.label}</ListItem>
        ))}
      </List>
    </Card>
  );
}

/** The top bar of step two: it is the bar of the screen, so it sits outside the padded page and spans the whole width. */
export function GameBar({ slug }) {
  const game = gameOf(slug);
  return <Navbar title={game?.name || 'Game'} onBack={() => go('/games')} />;
}

/** Step two of the catalog on a phone: the kinds of offers of a game, one row each; a row opens the listing. */
export function GameMenu({ slug }) {
  const game = gameOf(slug);
  if (!game) return <Page><Status status="neutral" title="Game not found" actionLabel="All games" onAction={() => go('/games')} /></Page>;
  const wow = game.category === 'World of Warcraft';
  const kinds = wow ? SERVICES : [{ id: 'hot', label: 'All offers' }, { id: 'currency', label: 'Currency' }, { id: 'items', label: 'Items' }, { id: 'boost', label: 'Boosting' }];
  const open = (id) => go(id === 'gold' && wow ? '/games/wow/gold' : `/games/${slug}?s=${id}`);
  return (
    <List aria-label={`${game.name} offers`}>
      {kinds.map((k) => <ListItem key={k.id} onClick={() => open(k.id)} details={<Icon name="ChevronRight" size={20} />}>{k.id === 'hot' ? 'All offers' : k.label}</ListItem>)}
    </List>
  );
}

/** The game page: version tabs, the services menu, the offers and the questions. Only World of Warcraft has offers here. */
export function Game({ slug, service = 'hot' }) {
  const game = gameOf(slug);
  const [version, setVersion] = useState('Midnight');
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(1);
  if (!game) return <Page><Status status="neutral" title="Game not found" actionLabel="All games" onAction={() => go('/games')} /></Page>;
  if (game.category !== 'World of Warcraft') {
    return (
      <Page>
        <Breadcrumbs items={[{ label: 'Home', href: '#/' }, { label: 'Games', href: '#/games' }, { label: game.name }]} />
        <Status status="neutral" title={`${game.name} offers are on the way`} description="This example has the full catalog for World of Warcraft only" actionLabel="Open World of Warcraft" onAction={() => go('/games/wow')} />
      </Page>
    );
  }
  let list = OFFERS.filter((o) => service === 'hot' ? !!o.badge : o.service === service);
  list = [...list].sort((a, b) => (sort === 'price' ? a.price - b.price : sort === 'rating' ? b.rating - a.rating : b.reviews - a.reviews));
  const per = 6;
  const pages = Math.max(1, Math.ceil(list.length / per));
  const shown = list.slice((page - 1) * per, page * per);
  const title = SERVICES.find((s) => s.id === service)?.label || 'Hot offers';
  return (
    <Page>
      <PageHead crumbs={[{ label: 'Home', href: '#/' }, { label: 'Games', href: '#/games' }, { label: 'World of Warcraft' }]} title="WoW boost, professional World of Warcraft boosting service">
        <Tabs value={version} onValueChange={setVersion}><TabList label="Game version" size="sm">{WOW_VERSIONS.map((v) => <Tab key={v} value={v}>{v}</Tab>)}</TabList></Tabs>
      </PageHead>
      <div className="og-split">
        <div className="og-sticky og-stack"><ServiceMenu current={service} /></div>
        <div className="og-stack og-stack--lg">
          <div className="og-row og-row--between">
            <h2 className="og-h2">{title}</h2>
            <Select size="sm" label="Sort by" value={sort} onValueChange={(v) => { setSort(v); setPage(1); }} options={[{ value: 'popular', label: 'Popular' }, { value: 'price', label: 'Price, low to high' }, { value: 'rating', label: 'Rating' }]} />
          </div>
          {shown.length ? <Bleed className="og-listing"><div className="og-grid og-grid--tiles">{shown.map((o) => <OfferTile key={o.id} offer={o} />)}</div></Bleed> : <Status status="neutral" title="No offers here yet" description="Choose another service" />}
          {pages > 1 && <Pagination page={page} total={pages} onPageChange={setPage} />}
        </div>
      </div>
      <Section title="Questions about boosting"><Faq /></Section>
    </Page>
  );
}

export function Faq() {
  return <CollapsibleGroup items={FAQ.map(([q, a], i) => ({ value: String(i), title: q, content: <p className="og-text">{a}</p> }))} />;
}

/** The gold page: region, realm and faction, then the sellers, and a purchase panel for the chosen one. */
export function Gold() {
  const store = useStore();
  const [region, setRegion] = useState('EU');
  const [realm, setRealm] = useState('Draenor');
  const [faction, setFaction] = useState('Alliance');
  const [online, setOnline] = useState(false);
  const [sort, setSort] = useState('price');
  const [pick, setPick] = useState(SELLERS[0].id);
  const [amount, setAmount] = useState(500);
  const [method, setMethod] = useState('mail');
  const [character, setCharacter] = useState('');
  const { toast } = useToast();
  const sellers = useMemo(() => [...SELLERS].filter((s) => !online || s.online).sort((a, b) => (sort === 'price' ? a.per - b.per : b.orders - a.orders)), [online, sort]);
  const seller = SELLERS.find((s) => s.id === pick) || sellers[0];
  const price = +((amount / 1000) * seller.per * (method === 'express' ? 1.1 : 1)).toFixed(2);
  const [tried, setTried] = useState(false);
  const noName = !character.trim();
  const add = () => {
    setTried(true);
    if (noName) { document.getElementById('og-character')?.focus(); return; }
    store.add({ key: `gold-${seller.id}-${realm}-${amount}-${method}`, title: `WoW Gold, ${amount}K`, sub: `${region} ${realm}, ${faction}, ${seller.name}, ${method === 'mail' ? 'Mail' : method === 'trade' ? 'Trade' : 'Express'}`, price, character });
    toast({ message: 'Added to the cart', status: 'success', action: { label: 'Open cart', onClick: () => go('/cart') } });
  };
  return (
    <Page>
      <PageHead crumbs={[{ label: 'Home', href: '#/' }, { label: 'World of Warcraft', href: '#/games/wow' }, { label: 'WoW Gold' }]} title="Buy WoW Gold, cheap World of Warcraft gold for sale" meta="383,230 gold orders completed. Most orders arrive within 15 minutes" />
      <div className="og-split og-split--right">
        <div className="og-stack og-stack--lg">
          <div className="og-row">
            <Select size="sm" label="Region" value={region} onValueChange={(v) => { setRegion(v); setRealm(REALMS[v][0]); }} options={REGIONS.map((r) => ({ value: r, label: r }))} />
            <Select size="sm" label="Realm" value={realm} onValueChange={setRealm} options={REALMS[region].map((r) => ({ value: r, label: r }))} />
            <Select size="sm" label="Faction" value={faction} onValueChange={setFaction} options={FACTIONS.map((r) => ({ value: r, label: r }))} />
          </div>
          <div className="og-row og-row--between">
            <Switch label="Seller online" checked={online} onCheckedChange={setOnline} />
            <Select size="sm" label="Sort by" value={sort} onValueChange={setSort} options={[{ value: 'price', label: 'Price' }, { value: 'reliability', label: 'Reliability' }]} />
          </div>
          <div className="og-table-wrap">
            <Table
              data={sellers}
              rowKey="id"
              caption="Gold sellers"
              hoverable
              onRowClick={(s) => setPick(s.id)}
              selectionMode="single"
              selectedKeys={[pick]}
              onSelectionChange={(k) => k[0] && setPick(k[0])}
              columns={[
                { key: 'name', header: 'Seller', width: proportional(2, { minWidth: 160 }), renderCell: (s) => <span className="og-row">{s.name}{s.online && <Badge variant="success" size="sm" label="Online" />}</span> },
                { key: 'rating', header: 'Reliability', width: proportional(2, { minWidth: 150 }), renderCell: (s) => <Stars value={s.rating} reviews={s.orders} /> },
                { key: 'stock', header: 'In stock', width: proportional(1, { minWidth: 90 }), renderCell: (s) => `${s.stock}K` },
                { key: 'per', header: 'Per 1K', width: proportional(1, { minWidth: 80 }), renderCell: (s) => money(s.per) },
              ]}
            />
          </div>
        </div>
        <Card variant="surface" padding={5}>
          <div className="og-stack og-stack--lg og-sticky">
            <h2 className="og-h3">{seller.name}</h2>
            <Slider label="Gold, thousands" min={50} max={Math.max(100, seller.stock)} step={50} value={Math.min(amount, seller.stock)} onValueChange={(v) => setAmount(v)} showValue />
            <RadioGroup title="Delivery" value={method} onValueChange={setMethod} options={[{ value: 'mail', label: 'Mail' }, { value: 'trade', label: 'Trade' }, { value: 'express', label: 'Express, +10%' }]} />
            <TextField id="og-character" label="Character name" value={character} onChange={(e) => { setCharacter(e.target.value); setTried(false); }} status={tried && noName ? 'error' : undefined} caption={tried && noName ? 'Enter the name of the character that gets the gold' : 'Check the spelling: gold goes to this character'} />
            <div className="og-stack">
              <p className="og-price">{money(price)}</p>
              <Button variant="primary" size="lg" width="100%" label="Add to cart" onClick={add} />
            </div>
          </div>
        </Card>
      </div>
      <Section title="Questions about gold"><Faq /></Section>
    </Page>
  );
}
