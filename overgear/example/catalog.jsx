// The catalog: a classifier of the pages of the shop. It leads to the listings (games.jsx), where the products are.
//   /catalog            the games, by group and by name
//   /catalog/:slug      the kinds of offers of a game (a row opens the listing of that kind)
// On a desktop both are one page of two columns: the games on the left, the kinds of the chosen game on the right.
import { useState } from '../../src/react.js';
import { Bleed } from '../../src/components/Layout.jsx';
import { ChipGroup } from '../../src/components/ChipGroup.jsx';
import { TextField } from '../../src/components/TextField.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Card } from '../../src/components/Card.jsx';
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

/** The kinds of offers of a game (the groups of its listings). */
const kindsOf = (game) => (game.category === 'World of Warcraft' ? SERVICES : [{ id: 'hot', label: 'All offers' }, { id: 'currency', label: 'Currency' }, { id: 'items', label: 'Items' }, { id: 'boost', label: 'Boosting' }]);
const openKind = (game, id) => go(id === 'gold' && game.category === 'World of Warcraft' ? '/games/wow/gold' : id === 'hot' ? `/games/${game.slug}` : `/games/${game.slug}?s=${id}`);

/** The two columns of the catalog: the games on the left (with a search) and the kinds of offers of the chosen game on the right. A kind opens its listing. */
export function CatalogColumns({ slug, onChoose, select }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(slug || GAMES[0].slug);
  const game = gameOf(active) || GAMES[0];
  const list = GAMES.filter((g) => g.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="og-catalog">
      <div className="og-stack og-catalog__left">
        <TextField type="search" size="sm" className="og-catalog__search" label="Find a game" value={q} onChange={(e) => setQ(e.target.value)} />
        <Card variant="surface" padding={2}>
          <div className="og-catalog__games">
            <List aria-label="Games">
              {list.map((g) => <ListItem key={g.slug} active={g.slug === game.slug} onClick={() => (select ? select(g.slug) : setActive(g.slug))} details={<Icon name="ChevronRight" size={20} />}>{g.name}</ListItem>)}
            </List>
            {!list.length && <Status status="neutral" title="No game found" description="Try another name" />}
          </div>
        </Card>
      </div>
      <div className="og-stack og-catalog__right">
        <h2 className="og-catalog__title">{game.name}</h2>
        <Card variant="surface" padding={2}>
          <List aria-label={`${game.name} offers`}>
            {kindsOf(game).map((k) => <ListItem key={k.id} onClick={() => { onChoose?.(); openKind(game, k.id); }} details={<Icon name="ChevronRight" size={20} />}>{k.id === 'hot' ? 'All offers' : k.label}</ListItem>)}
          </List>
        </Card>
      </div>
    </div>
  );
}

/** The catalog as a page of a desktop (a direct link): the columns under a title. */
export function CatalogDesktop({ slug }) {
  return (
    <Page>
      <PageHead title="Catalog" />
      <CatalogColumns key={slug} slug={slug} select={(s) => go(`/catalog/${s}`)} />
    </Page>
  );
}

/** The kinds of offers of a game on a phone, one row each; a row opens the listing of that kind. */
export function CatalogGame({ slug }) {
  const game = gameOf(slug);
  if (!game) return <Page><Status status="neutral" title="Game not found" actionLabel="Catalog" onAction={() => go('/catalog')} /></Page>;
  return (
    <List aria-label={`${game.name} offers`}>
      {kindsOf(game).map((k) => <ListItem key={k.id} onClick={() => openKind(game, k.id)} details={<Icon name="ChevronRight" size={20} />}>{k.id === 'hot' ? 'All offers' : k.label}</ListItem>)}
    </List>
  );
}
