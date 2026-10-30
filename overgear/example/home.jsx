import { useState, useRef, useEffect } from '../../src/react.js';
import { Button } from '../../src/components/Button.jsx';
import { Card } from '../../src/components/Card.jsx';
import { ChipGroup } from '../../src/components/ChipGroup.jsx';
import { Skeleton } from '../../src/components/Skeleton.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { Banner } from '../../src/components/Banner.jsx';
import { go } from './util.js';
import { GAMES, OFFERS, REVIEWS, CATEGORIES, TILE_ROWS, gameOf } from './data.js';
import { Bleed } from '../../src/components/Layout.jsx';
import { Page, Section, GameTile, GameChip, OfferTile, Stars } from './ui.jsx';

// 3D icons: Microsoft Fluent Emoji (MIT), linked from a CDN
const ART = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets';

/** A word of the headline with a small 3D icon before it. Each kind of icon has its own short move: a gem shines, a coin spins, a trophy jumps.
 *  The icons play one at a time on their own, and a click on an icon plays it too (decorative: it is not a control). */
function Word({ art, kind, playing, onPlay, onEnd, children }) {
  return (
    <span className="og-nowrap">
      <span className={`og-hero__ico${playing ? ` is-playing is-${kind}` : ''}`} aria-hidden="true" onClick={onPlay} onAnimationEnd={onEnd}>
        <img src={`${ART}/${art}`} alt="" width="44" height="44" draggable="false" />
      </span>
      {children}
    </span>
  );
}

/** The count of orders: now and then it grows by a few, and the number runs up to the new value with a small pop. With the animations off it stays still. */
function Orders({ start }) {
  const [value, setValue] = useState(start);
  const [bump, setBump] = useState(false);
  const shown = useRef(start);
  const [text, setText] = useState(start);
  useEffect(() => {
    const off = () => !parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--baseui-duration-500'));
    let timer;
    const schedule = () => { timer = setTimeout(() => { if (!off() && !document.hidden) setValue((v) => v + 1 + Math.floor(Math.random() * 3)); schedule(); }, 5000 + Math.random() * 4000); };
    schedule();
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (value === shown.current) return undefined;
    const from = shown.current;
    const t0 = performance.now();
    let raf;
    setBump(true);
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 700);
      const eased = 1 - (1 - k) ** 3;
      shown.current = Math.round(from + (value - from) * eased);
      setText(shown.current);
      if (k < 1) raf = requestAnimationFrame(tick);
      else setBump(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className={`og-orders${bump ? ' is-bump' : ''}`}>{text.toLocaleString('en-US')}</span>;
}

/** "Show more": a first batch, then a batch at a time after a short load that shows skeletons in the places of the tiles to come. */
function useShowMore(total, first, step, resetKey) {
  const [count, setCount] = useState(first);
  const [loading, setLoading] = useState(false);
  useEffect(() => { setCount(first); setLoading(false); }, [resetKey, first]);
  useEffect(() => {
    if (!loading) return undefined;
    const t = setTimeout(() => { setCount((c) => Math.min(total, c + step)); setLoading(false); }, 800);
    return () => clearTimeout(t);
  }, [loading, total, step]);
  return { shown: Math.min(count, total), loading, more: () => setLoading(true), done: count >= total, coming: Math.min(step, total - count) };
}

/** Which icon plays now: one after another every few seconds, unless the animations are off. */
function useTakeTurns(count, every = 3600) {
  const [now, setNow] = useState(-1);
  const turn = useRef(0);
  useEffect(() => {
    const off = () => !parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--baseui-duration-500'));
    const id = setInterval(() => {
      if (off() || document.hidden) return;
      setNow(turn.current % count);
      turn.current += 1;
    }, every);
    return () => clearInterval(id);
  }, [count, every]);
  return [now, setNow];
}

const BENEFITS = [
  ['Coins01', 'Best value for your money', 'Fixed prices with no hidden fees. What you see on the offer is what you pay'],
  ['ShieldTick', '100% moneyback guarantee', 'If an order is not done as described, the money goes back to where it came from'],
  ['Package', 'One-stop shop', 'Gold, boosts, leveling and coaching for more than sixty games in one cart'],
];
const STEPS = [
  ['Browse the catalog', 'Pick a game and a service, then choose the options you need'],
  ['Book a slot and pay', 'Pay by card or a wallet. The money is held until the work is done'],
  ['The booster starts', 'A verified pro plays or helps you play, and you can follow it in the chat'],
  ['Confirm completion', 'Check the result, confirm, and leave a review'],
];

export function Home() {
  const [playing, setPlaying] = useTakeTurns(3);
  const turn = (i) => ({ playing: playing === i, onPlay: () => setPlaying(i), onEnd: () => setPlaying(-1) });
  const [category, setCategory] = useState('All games');
  // the products of different games take turns, so the first screen is varied
  const products = (() => {
    const by = new Map();
    for (const o of OFFERS) if (category === 'All games' || gameOf(o.game).category === category) by.set(o.game, [...(by.get(o.game) || []), o]);
    const lists = [...by.values()];
    const out = [];
    for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) out.push(l[i]);
    return out;
  })();
  // Popular products never end: the same products come again
  const dealsMore = useShowMore(Infinity, 8, 8, category);
  // the listing always ends a row: the number of cards is a multiple of the number of columns
  const gridRef = useRef(null);
  const [cols, setCols] = useState(2);
  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const read = () => setCols(Math.max(1, getComputedStyle(el).gridTemplateColumns.split(' ').length));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const rows = (n) => Math.ceil(n / cols) * cols;
  return (
    <Page>
      <div className="og-hero">
        <div className="og-stack og-stack--tight og-hero__head">
          <h1>
            Save your time getting <Word art="Gem%20stone/3D/gem_stone_3d.png" kind="shine" {...turn(0)}>items</Word>,{' '}
            <Word art="Coin/3D/coin_3d.png" kind="spin" {...turn(1)}>currency</Word> and <Word art="Trophy/3D/trophy_3d.png" kind="jump" {...turn(2)}>skills</Word>
          </h1>
        </div>
        <div className="og-stack og-stack--tight og-hero__stats">
          <p className="og-hero__rating">
            <Icon name="Star01" size={20} filled />
            <span className="og-text">4.9 out of 5 from our clients</span>
          </p>
          <p className="og-text"><Orders start={2318976} /> orders completed</p>
        </div>
      </div>
      <section className="og-section" aria-label="Games">
        <Bleed scroll>
          <div className="og-grows">
            {TILE_ROWS.map((row, i) => (
              <div key={i} className="og-grow">
                {row.map(([slug, width]) => <GameChip key={slug} slug={slug} width={width} />)}
              </div>
            ))}
          </div>
        </Bleed>
      </section>
      <Section title={<span className="og-title-ico"><img src={`${ART}/Fire/3D/fire_3d.png`} alt="" width="32" height="32" />Popular products</span>} close>
        <Bleed scroll className="og-chips">
          <ChipGroup
            size="sm"
            aria-label="Category"
            value={[category]}
            onValueChange={(v) => v.length && setCategory(v[v.length - 1])}
            options={CATEGORIES.map((c) => ({ value: c, label: c === 'All games' ? 'All Games' : c }))}
          />
        </Bleed>
        <div className="og-stack og-stack--snug">
          <Bleed className="og-listing"><div className="og-grid og-grid--tiles" ref={gridRef} aria-busy={dealsMore.loading || undefined}>
            {Array.from({ length: rows(dealsMore.shown) }, (_, i) => <OfferTile key={`${category}${i}`} offer={products[i % products.length]} />)}
            {dealsMore.loading && Array.from({ length: rows(dealsMore.shown + dealsMore.coming) - rows(dealsMore.shown) }, (_, i) => <Skeleton key={`s${i}`} variant="rect" height="auto" className="og-skel og-skel--deal" />)}
          </div></Bleed>
          <Button variant="secondary" size="lg" textSize={16} width="100%" label="Show more" disabled={dealsMore.loading} loading={dealsMore.loading} onClick={dealsMore.more} />
        </div>
      </Section>
      <Section title="How it works">
        <ol className="og-steps">
          {STEPS.map(([t, d], i) => (
            <li key={t}><span className="og-step-n" aria-hidden="true">{i + 1}</span><div className="og-stack og-stack--tight"><h3 className="og-h3">{t}</h3><p className="og-text">{d}</p></div></li>
          ))}
        </ol>
      </Section>
      <Section title="Gamers trust Overgear">
        <div className="og-grid og-grid--three">
          {BENEFITS.map(([icon, t, d]) => (
            <Card key={t} variant="surface" padding={5}>
              <div className="og-stack"><Icon name={icon} size={32} /><h3 className="og-h3">{t}</h3><p className="og-text">{d}</p></div>
            </Card>
          ))}
        </div>
      </Section>
      <Section title="What our clients say">
        <div className="og-scroller">
          {REVIEWS.map(([name, text]) => (
            <Card key={name} variant="surface" padding={5}>
              <div className="og-stack">
                <div className="og-row"><Avatar alt={name} size="sm" /><span className="og-text">{name}</span></div>
                <Stars value={5} />
                <p className="og-text">{text}</p>
              </div>
            </Card>
          ))}
        </div>
      </Section>
      <Banner status="info" title="We are hiring pro players">
        More than 5,000 pros already earn with us. Join them and play for clients on your own schedule
      </Banner>
    </Page>
  );
}
