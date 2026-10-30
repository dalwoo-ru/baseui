// The catalog: a classifier of the pages of the shop. It leads to the listings (games.jsx), where the products are.
//   /catalog            the games, by group and by name
//   /catalog/:slug      the kinds of offers of a game (a row opens the listing of that kind)
import { useState } from '../../src/react.js';
import { Bleed } from '../../src/components/Layout.jsx';
import { ChipGroup } from '../../src/components/ChipGroup.jsx';
import { TextField } from '../../src/components/TextField.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { Navbar } from '../../src/components/MobileNavigation.jsx';
import { go } from './util.js';
import { GAMES, CATEGORIES, SERVICES, gameOf } from './data.js';
import { Page, PageHead, GameTile } from './ui.jsx';

/** The games of the shop, by group (the chips) and by name. */
export function Catalog({ category = 'All games' }) {
  const [q, setQ] = useState('');
  const list = GAMES.filter((g) => (category === 'All games' || g.category === category) && g.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Page>
      <PageHead title="Catalog" />
      <div className="og-stack">
        <TextField type="search" label="Find a game" value={q} onChange={(e) => setQ(e.target.value)} />
        <Bleed scroll className="og-chips">
          <ChipGroup size="sm" aria-label="Groups of games" value={[category]} onValueChange={(v) => v.length && go(v[v.length - 1] === 'All games' ? '/catalog' : `/catalog?c=${encodeURIComponent(v[v.length - 1])}`)} options={CATEGORIES.map((c) => ({ value: c, label: c === 'All games' ? 'All games' : c }))} />
        </Bleed>
        {list.length ? <div className="og-grid og-grid--games">{list.map((g) => <GameTile key={g.slug} game={g} />)}</div> : <Status status="neutral" title="No game found" description="Try another name" actionLabel="Clear" actionVariant="secondary" onAction={() => setQ('')} />}
      </div>
    </Page>
  );
}

/** The top bar of a catalog page of a game on a phone: it is the bar of the screen, so it sits outside the padded page and spans the whole width. */
export function CatalogBar({ slug }) {
  const game = gameOf(slug);
  return <Navbar title={game?.name || 'Game'} onBack={() => go('/catalog')} />;
}

/** The kinds of offers of a game, one row each; a row opens the listing of that kind. */
export function CatalogGame({ slug, mobile }) {
  const game = gameOf(slug);
  if (!game) return <Page><Status status="neutral" title="Game not found" actionLabel="Catalog" onAction={() => go('/catalog')} /></Page>;
  const wow = game.category === 'World of Warcraft';
  const kinds = wow ? SERVICES : [{ id: 'hot', label: 'All offers' }, { id: 'currency', label: 'Currency' }, { id: 'items', label: 'Items' }, { id: 'boost', label: 'Boosting' }];
  const open = (id) => go(id === 'gold' && wow ? '/games/wow/gold' : id === 'hot' ? `/games/${slug}` : `/games/${slug}?s=${id}`);
  const list = (
    <List aria-label={`${game.name} offers`}>
      {kinds.map((k) => <ListItem key={k.id} onClick={() => open(k.id)} details={<Icon name="ChevronRight" size={20} />}>{k.id === 'hot' ? 'All offers' : k.label}</ListItem>)}
    </List>
  );
  if (mobile) return list;
  return (
    <Page>
      <PageHead crumbs={[{ label: 'Home', href: '#/' }, { label: 'Catalog', href: '#/catalog' }, { label: game.name }]} title={game.name} />
      {list}
    </Page>
  );
}
