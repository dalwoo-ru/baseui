// Small shared pieces of the Overgear example, built from the baseui components.
import { Children, useState } from '../../src/react.js';
import { ClickableCard } from '../../src/components/Card.jsx';
import { Breadcrumbs } from '../../src/components/Breadcrumbs.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { RatingDisplay } from '../../src/components/Rating.jsx';
import { IconButton } from '../../src/components/Button.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { useStore } from './store.jsx';
import { go, href } from './util.js';
import { money, gameOf, GAME_TILES, EMOJI, sold } from './data.js';

const CARD_TONE = { blue: 'blue', 'blue-light': 'blue', green: 'green', orange: 'orange', pink: 'pink', red: 'red' };
const BADGE_VARIANT = { 'Hot Offer': 'error', Sale: 'success', 'Save More': 'info', Bundle: 'info', Seasonal: 'warning' };

/** The head of a page: breadcrumbs, then the title with its line under it as one group. */
export function PageHead({ crumbs, title, meta, children }) {
  return (
    <div className="og-stack og-stack--close">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="og-stack og-stack--hair">
        <h1 className="og-title">{title}</h1>
        {meta && <p className="og-meta">{meta}</p>}
        {children}
      </div>
    </div>
  );
}

/** `fill`: the page is one block that takes the whole screen, centered (a login prompt, an empty cart). */
export function Page({ children, fill }) {
  // the title of a page belongs to the first block under it: they are one group, 16px apart; the other blocks are a section apart
  const kids = Children.toArray(children);
  const head = kids[0]?.type === PageHead;
  return (
    <div className={`og-page${fill ? ' og-page--fill' : ''}`}>
      {head ? <div className="og-stack">{kids[0]}{kids[1]}</div> : kids[0]}
      {kids.slice(head ? 2 : 1)}
    </div>
  );
}

export function Section({ title, action, close, children }) {
  return (
    <section className={`og-section${close ? ' og-section--close' : ''}`}>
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
        {game.cover && <img className="og-gchip__art" src={game.cover} alt="" loading="lazy" draggable="false" />}
      </span>
    </ClickableCard>
  );
}

/** A game tile: a cover with the name of the game over it. The cover is drawn from the tone of the game; `game.cover` (an image url) replaces it. */
export function GameTile({ game }) {
  return (
    <ClickableCard label={game.name} variant="transparent" padding={0} onClick={() => go(`/games/${game.slug}`)}>
      <span className="og-cover" data-tone={game.tone} style={game.cover ? { backgroundImage: `url(${game.cover})` } : undefined}>
        <span className="og-cover__title">{game.name}</span>
      </span>
    </ClickableCard>
  );
}

export const Stars = ({ value, reviews }) => (
  <span className="og-row">
    <RatingDisplay value={Math.round(value)} size="sm" />
    <span className="og-meta">{reviews ? `${value.toFixed(1)} (${reviews})` : value.toFixed(1)}</span>
  </span>
);

export function WishButton({ id, compact }) {
  const store = useStore();
  const on = store.wishlist.includes(id);
  // the heart plays a short move when it is tapped: a pop when it fills, a quiet shrink when it empties
  const [move, setMove] = useState('');
  const icon = <span className={`og-heart${move ? ` is-${move}` : ''}`} onAnimationEnd={() => setMove('')}><Icon name="Heart" size={24} filled={on} /></span>;
  return <IconButton variant="ghost" size={compact ? 'xsm' : 'md'} label={on ? 'Remove from wishlist' : 'Add to wishlist'} icon={icon} onClick={(e) => { e.stopPropagation(); setMove(on ? 'off' : 'on'); store.toggleWish(id); }} />;
}

/** A listing item with the heart over its picture. The heart is a button of its own, so it sits next to the card, not inside it. */
function Wished({ id, inset, children }) {
  return (
    <div className="og-wished" style={{ '--og-wish-inset': inset }}>
      {children}
      <span className="og-wished__btn"><WishButton id={id} compact /></span>
    </div>
  );
}

/** An offer of a game: art, badge, title, three points, the price and the time. */
export function OfferCard({ offer }) {
  const game = gameOf(offer.game);
  return (
    <Wished id={offer.id} inset="var(--baseui-spacing-4)">
    <ClickableCard label={offer.title} variant="surface" padding={3} onClick={() => go(`/offer/${offer.id}`)}>
      <span className="og-stack og-stack--lg">
        <span className="og-art" role="img" aria-label={`${game.name}: ${offer.title}`}>
          {offer.image ? <img src={offer.image} alt="" loading="lazy" /> : <Icon name="Image01" size={32} />}
        </span>
        <span className="og-stack--tight og-stack">
          <span className="og-row og-row--between">
            {offer.badge ? <Badge variant={BADGE_VARIANT[offer.badge] || 'secondary'} label={offer.badge} /> : <span />}
            <span className="og-meta">{`${sold(offer.sold)} sold`}</span>
          </span>
          <span className="og-h3">{offer.title}</span>
          <ul className="og-bullets">
            {offer.bullets.map((b) => (
              <li key={b}>
                <Icon name="Check" size={16} />
                {b}
              </li>
            ))}
          </ul>
        </span>
        <span className="og-row og-row--between og-row--nowrap">
          <span className="og-price">{`From ${money(offer.price)}`}</span>
          <Stars value={offer.rating} />
        </span>
      </span>
    </ClickableCard>
    </Wished>
  );
}

/** A marketplace tile: a square picture with the badge over it, the price, the title in two lines, the rating and the time. Two to a row on a phone. */
export function OfferTile({ offer }) {
  const game = gameOf(offer.game);
  return (
    <Wished id={offer.id} inset="var(--baseui-spacing-3)">
    <ClickableCard label={offer.title} variant="surface" padding={2} onClick={() => go(`/offer/${offer.id}`)}>
      <span className="og-tile-offer">
        <span className="og-tile-offer__art" data-tone={game.tone} data-object={offer.art ? "" : undefined} role="img" aria-label={`${game.name}: ${offer.title}`}>
          {offer.image ? <img src={offer.image} alt="" loading="lazy" /> : offer.art ? <img className="og-tile-offer__object" src={EMOJI(offer.art)} alt="" loading="lazy" draggable="false" /> : <Icon name="Image01" size={32} />}
          {offer.badge && <span className="og-tile-offer__badge"><Badge variant={BADGE_VARIANT[offer.badge] || 'secondary'} size="sm" label={offer.badge} /></span>}
        </span>
        <span className="og-tile-offer__body" data-spacing-ignore="">
          <span className="og-price og-price--sm">{money(offer.price)}</span>
          <span className="og-tile-offer__title">{offer.title}</span>
          <span className="og-tile-offer__meta"><span className="og-tile-offer__rate"><Icon name="Star01" size={16} filled />{offer.rating.toFixed(1)}</span><span className="og-meta">{`${sold(offer.sold)} sold`}</span></span>
        </span>
      </span>
    </ClickableCard>
    </Wished>
  );
}

export const Link = ({ to, children, ...rest }) => <a href={href(to)} {...rest}>{children}</a>;
