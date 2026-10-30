// Small shared pieces of the Overgear example, built from the baseui components.
import { Children, useState } from '../../src/react.js';
import { ClickableCard } from '../../src/components/Card.jsx';
import { ProductListing } from '../../src/components/ProductListing.jsx';
import { Breadcrumbs } from '../../src/components/Breadcrumbs.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { IconButton } from '../../src/components/Button.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { Chip } from '../../src/components/Chip.jsx';
import { Dropdown } from '../../src/components/Dropdown.jsx';
import { useStore } from './store.jsx';
import { go, href } from './util.js';
import { money, gameOf, GAME_TILES, GAME_TAGS, EMOJI, sold } from './data.js';

const CARD_TONE = { blue: 'blue', 'blue-light': 'blue', green: 'green', orange: 'orange', pink: 'pink', red: 'red' };
const BADGE_VARIANT = { 'Hot Offer': 'error', Sale: 'success', 'Save More': 'info', Bundle: 'info', Seasonal: 'warning' };

/** The head of a page: breadcrumbs, then the title with its line under it as one group. */
export function PageHead({ crumbs, title, meta, media, children }) {
  return (
    <div className={`og-stack ${crumbs ? 'og-stack--crumbs' : 'og-stack--close'}`}>
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className={media ? 'og-head-row' : undefined}>
        {media}
        <div className="og-stack og-stack--hair">
          <h1 className="og-title">{title}</h1>
          {meta && <p className="og-meta">{meta}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}

/** `fill`: the page is one block that takes the whole screen, centered (a login prompt, an empty cart). */
export function Page({ children, fill, roomy, crumbs: withCrumbs }) {
  // the title of a page belongs to the first block under it: they are one group, 16px apart; the other blocks are a section apart
  const kids = Children.toArray(children);
  const head = kids[0]?.type === PageHead;
  const crumbs = withCrumbs || (head && kids[0].props.crumbs);
  return (
    <div className={`og-page${fill ? ' og-page--fill' : ''}${roomy ? ' og-page--roomy' : ''}${crumbs ? ' og-page--crumbs' : ''}`}>
      {head ? <div className="og-stack">{kids[0]}{kids[1]}</div> : kids[0]}
      {kids.slice(head ? 2 : 1)}
    </div>
  );
}

export function Section({ title, action, close, wide, children }) {
  return (
    <section className={`og-section${close ? ' og-section--close' : ''}${wide ? ' og-section--wide' : ''}`}>
      {(title || action) && (
        <div className="og-section__head">
          {title && <h2 className="og-h2">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** A tile of the games block: a light card with the name of the game and its picture on the right, fading into the card. */
export function GameChip({ slug, width }) {
  const game = gameOf(slug);
  return (
    <ClickableCard label={game.name} variant="default" padding={0} onClick={() => go(`/games/${slug}`)} style={{ width, flex: 'none' }}>
      <span className="og-gchip">
        <span className="og-gchip__name">{game.name}</span>
        {GAME_TAGS[slug] && <span className="og-gchip__tag"><Badge variant="primary" size="sm" label={GAME_TAGS[slug]} icon={<img src={EMOJI('Fire')} alt="" width="12" height="12" draggable="false" />} /></span>}
        {game.cover && <img className="og-gchip__art" src={game.cover} alt="" loading="lazy" draggable="false" />}
      </span>
    </ClickableCard>
  );
}

/** A game tile: a cover with the name of the game over it. The cover is drawn from the tone of the game; `game.cover` (an image url) replaces it. */
export function GameTile({ game }) {
  return (
    <ClickableCard label={game.name} variant="transparent" padding={0} onClick={() => go(`/catalog/${game.slug}`)}>
      <span className="og-cover" data-tone={game.tone} style={game.cover ? { backgroundImage: `url(${game.cover})` } : undefined}>
        <span className="og-cover__title">{game.name}</span>
      </span>
    </ClickableCard>
  );
}

/** The score: one star the size of the text, the number (regular, primary) and the count of ratings (secondary, in brackets); `size="md"` is the bigger text for a page header. */
export const Stars = ({ value, reviews, size = 'sm' }) => (
  <span className="og-rate" data-size={size}>
    <Icon name="Star01" size={size === 'md' ? 16 : 14} filled aria-hidden="true" className="og-rate__star" />
    <span className="og-rate__text">
      <span className="og-rate__value">{value.toFixed(1)}</span>
      {reviews ? <span className="og-rate__count">{`(${reviews})`}</span> : null}
    </span>
  </span>
);

export function WishButton({ id, compact, variant = 'ghost' }) {
  const store = useStore();
  const on = store.wishlist.includes(id);
  // the heart plays a short move when it is tapped: a pop when it fills, a quiet shrink when it empties
  const [move, setMove] = useState('');
  const icon = <span className={`og-heart${move ? ` is-${move}` : ''}`} onAnimationEnd={() => setMove('')}><Icon name="Heart" size={24} filled={on} /></span>;
  return <IconButton variant={variant} size={compact ? 'xsm' : 'md'} tooltip={false} label={on ? 'Remove from favorites' : 'Add to favorites'} icon={icon} onClick={(e) => { e.stopPropagation(); setMove(on ? 'off' : 'on'); store.toggleWish(id); }} />;
}

/** The props of a ProductCard for an offer (the card of the design system), with the heart of the favorites. */
export function offerProps(o, store, key = o.id) {
  const game = gameOf(o.game);
  return {
    id: key,
    title: o.title,
    price: money(o.price),
    image: o.image,
    imageAlt: `${game.name}: ${o.title}`,
    badge: o.badge,
    badgeVariant: BADGE_VARIANT[o.badge] || 'secondary',
    rating: o.rating,
    meta: `${sold(o.sold)} sold`,
    onClick: () => go(`/offer/${o.id}`),
    favorite: { active: store.wishlist.includes(o.id), onToggle: () => store.toggleWish(o.id) },
  };
}

/** The offers as a listing of the design system: whole rows, "Show more" after the first two (the setting of the example). */
export function OfferListing({ offers, ...rest }) {
  const store = useStore();
  return <ProductListing more="infinite" items={offers.map((o, i) => offerProps(o, store, o.listKey ?? `${o.id}~${i}`))} {...rest} />;
}

export const Link = ({ to, children, ...rest }) => <a href={href(to)} {...rest}>{children}</a>;


/** The way a listing is sorted: a chip with the current method and a chevron at its right end; it opens the list of methods (no "Sort by" label). */
export function SortChip({ value, onValueChange, options, label = 'Sorting' }) {
  const current = options.find((o) => o.value === value) || options[0];
  return (
    <Dropdown
      size="sm"
      label={label}
      value={value}
      onValueChange={onValueChange}
      options={options}
      trigger={<Chip size="sm" action="press" endIcon={<Icon name="ChevronDown" size={20} />}>{current.label}</Chip>}
    />
  );
}
