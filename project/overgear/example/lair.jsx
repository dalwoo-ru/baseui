// WoW Forever Onyxia's Lair: the product page of the factory (the "configurator" layout), built on baseui and the blocks of the sublibrary. A card with the method of the run on its top row,
// Onyxia on the art stage, the head and the add-ons beside her, the buy card on the right, and the story under it: what you get, how it works, requirements, FAQ, reviews.
// The price is `lair-core.js` (held by tests/lair.test.mjs); the prices, the rating and the counts are fixtures.
import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Accordion } from '../../../src/components/Accordion.jsx';
import { Breadcrumbs } from '../../../src/components/Breadcrumbs.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { CountSwitch, RegionSelect, AddonTile, HowItWorks } from '../components/configurator.jsx';
import { Callout, Mark } from '../components/kit.jsx';
import { useStore } from './store.jsx';
import { useAddedToCart, Page, CashbackTag, cashbackOf, PaymentLogos, PAY_OFFER } from './ui.jsx';
import { go } from './util.js';
import { offerOf } from './data.js';
import {
  REGION, METHOD, HEAD, EXTRAS, DEFAULTS, ART, WHY_US, REVIEWS, FAQ, asset, chosen, select, quote, normalize, optionDelta, deltaLabel, usd, eta, summary, journeyItems, routeLine,
} from './lair-core.js';

const STEP = (name) => asset(`steps/${name}.webp`);
const strong = (text) => <strong>{text}</strong>;

/** How it works, the route to the one raid: the steps two and three follow the boost method. */
function journey(c) {
  const onyxia = { art: ART.head, alt: 'Onyxia', artFit: 'cover' };
  const start = { title: 'We check your character', art: STEP('contact'), text: <>Right after checkout we get in touch to confirm your level 60 character and its Onyxia’s Lair attunement, and {strong('you pick the raid time.')}</> };
  if (c.method === 'self-play') {
    return [start,
      { title: 'You take the raid invite', art: STEP('agreed-time'), text: <>At the raid time you picked, log in to your level 60 character and accept the invite into our team, with {strong('no account sharing.')}</> },
      { title: 'Onyxia falls with you there', ...onyxia, text: <>You play your own character while our PRO raid clears the trash and every phase of Onyxia {strong('in a single run.')}</> }];
  }
  if (c.method === 'remote') {
    return [start,
      { title: 'Leave your PC on', art: STEP('remote'), text: <>At the raid time you picked, keep your PC on with the game ready, and {strong('no account details are shared.')}</> },
      { title: 'Your PRO plays on your PC', ...onyxia, text: <>A PRO connects to your PC and plays your character through every phase of Onyxia {strong('while you watch live.')}</> }];
  }
  return [start,
    { title: 'You share your login once', art: STEP('login'), text: <>You share your login details, we connect through a secure VPN, and {strong('no gear or tactics are needed from you.')}</> },
    { title: 'Your PRO takes Onyxia down', ...onyxia, text: <>A PRO plays your character in our 40-player raid, which clears the trash and every phase of Onyxia {strong('in a single run.')}</> }];
}

const Section = ({ id, title, children }) => (
  <section id={id} className="lair-section" aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`} className="lair-section__title">{title}</h2>
    {children}
  </section>
);

/** What the order guarantees, and what is only a chance, apart. */
function Included({ included, chance }) {
  const row = (text, i, mark) => <li key={i} className="lair-included__row"><span className={`lair-included__mark lair-included__mark--${mark}`}><Icon name={mark === 'sure' ? 'Check' : 'Zap'} size={20} /></span><p>{text}</p></li>;
  return (
    <div className="lair-included">
      <div className="lair-included__group"><h3 className="lair-included__label">Guaranteed with every order</h3><ul className="lair-included__list">{included.map((t, i) => row(t, i, 'sure'))}</ul></div>
      <div className="lair-included__group"><h3 className="lair-included__label">Depends on the drop</h3><ul className="lair-included__list">{chance.map((t, i) => row(t, i, 'chance'))}</ul></div>
    </div>
  );
}

const Requirements = ({ rows }) => (
  <dl className="lair-requirements">
    {rows.map(([label, value]) => <div key={label} className="lair-requirements__row"><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
);

function Reviews() {
  return (
    <div className="lair-reviews">
      <ul className="lair-reviews__list">
        {REVIEWS.map((r) => (
          <li key={r.name}>
            <figure className="lair-review">
              <span className="lair-stars" role="img" aria-label="Rated 5 out of 5 stars">{[1, 2, 3, 4, 5].map((n) => <span key={n} className="lair-stars__star"><Icon name="Star01" size={14} filled aria-hidden="true" /></span>)}</span>
              <blockquote>“{r.text}”</blockquote>
              <figcaption>{r.name}</figcaption>
              <a href="https://www.trustpilot.com/review/overgear.com" className="lair-link">Read on Trustpilot</a>
            </figure>
          </li>
        ))}
      </ul>
      <div className="lair-reviews__sum">
        <p className="lair-reviews__score"><span>Excellent</span><strong>4.9</strong><span className="lair-muted">out of 5</span></p>
        <span className="lair-stars lair-stars--big" role="img" aria-label="4.9 out of 5 stars">{[1, 2, 3, 4, 5].map((n) => <span key={n} className="lair-stars__star"><Icon name="Star01" size={18} filled aria-hidden="true" /></span>)}</span>
        <span className="lair-reviews__source"><Icon name="Star01" size={20} filled aria-hidden="true" />Trustpilot</span>
        <span className="lair-muted">Based on 37,206 reviews</span>
        <a href="https://www.trustpilot.com/review/overgear.com" className="lair-link lair-reviews__all">Read all reviews on Trustpilot</a>
      </div>
    </div>
  );
}

const Related = () => (
  <div className="lair-related">
    <div><h3 className="lair-related__title">Raiding more than Onyxia?</h3>
      <a className="lair-card" href="#/offer/abyss-kithix-grotto"><Badge variant="secondary" size="sm" label="Bundle" /><h4>Phase 1 All Raids<Icon name="ChevronRight" size={16} /></h4><ul><li>Onyxia’s Lair, Barrow Deeps and Hyjal Summit in one order</li></ul></a></div>
    <div><h3 className="lair-related__title">Other Phase 1 raids</h3>
      <ul className="lair-related__grid">
        {[{ title: 'Barrow Deeps', points: ['Full 8/8 clear in week 1', '2 items guaranteed'], from: '$446.00' }, { title: 'Hyjal Summit', points: ['Full raid clear', '3 items guaranteed'], from: '$947.75' }].map((r) => (
          <li key={r.title}><a className="lair-card" href="#/games/wow-forever"><h4>{r.title}<Icon name="ChevronRight" size={16} /></h4><ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul><p>From <strong>{r.from}</strong></p></a></li>
        ))}
      </ul></div>
  </div>
);

/** The buy card: its heading, the region, the live total with the cashback and the lines, the time of the run, one action and the promises. */
function BuyCard({ c, q, onChange, onBuy }) {
  const extras = q.lines.slice(1).filter((l) => l.amount !== 0);
  return (
    <div className="lair-buy" data-test-id="lair-buy">
      <div className="lair-buy__head"><h2>Onyxia’s Lair</h2><Mark tone="preorder">Pre-order</Mark></div>
      <RegionSelect
        legend="Region" value={c.region} onChange={(v) => onChange(select(c, REGION, v))}
        options={REGION.options.map((o) => ({ value: o.value, label: o.label, price: usd(quote({ ...c, region: o.value }).total, true) }))}
      />
      <div className="lair-buy__price">
        <span className="lair-muted">Total</span>
        <div className="lair-buy__total"><output aria-live="polite" data-test-id="lair-total">{usd(q.total)}</output><CashbackTag label={`${usd(+cashbackOf(q.total))} cashback`} /></div>
        {extras.length > 0 && (
          <ul aria-label="Price breakdown" className="lair-buy__lines">
            {q.lines.map((l, i) => <li key={l.label}><span>{l.label}</span><span>{i === 0 ? usd(l.amount) : `+${usd(l.amount)}`}</span></li>)}
          </ul>
        )}
        <p className="lair-buy__eta"><img src={asset('eta-clock.svg')} alt="" width="20" height="20" /><span><strong>{eta(q.etaHours)}</strong> estimated completion</span></p>
      </div>
      <Button variant="primary" size="lg" width="100%" label="Add to cart" onClick={onBuy} data-test-id="lair-cta" />
      <ul className="lair-buy__trust">
        <li><Icon name="ShieldTick" size={20} /><div><strong>100% Money-Back Guarantee</strong><p>We complete the job, or you get your money back. <a href="#/info/refund" className="lair-link">Refund policy</a></p></div></li>
        <li><Icon name="UserCheck01" size={20} /><div><strong>Character details</strong><p>You confirm them right after checkout</p></div></li>
      </ul>
      <PaymentLogos items={PAY_OFFER} />
    </div>
  );
}

export function Lair() {
  const store = useStore();
  const addedToCart = useAddedToCart();
  const offer = offerOf('onyxias-lair');
  const [c, setC] = useState(DEFAULTS);
  const [note, setNote] = useState('');
  const q = quote(c);
  if (!offer) return <Page><Status status="neutral" title="Offer not found" actionLabel="All games" onAction={() => go('/catalog')} /></Page>;
  const change = (next) => {
    const { config, removed } = normalize(next);
    setC(config);
    setNote(removed.length ? 'Live stream was removed: it is available with Piloted runs only' : '');
  };
  const add = () => { store.add({ key: `onyxias-lair-${JSON.stringify(c)}`, id: offer.id, image: offer.image, eta: eta(q.etaHours), title: 'WoW Forever Onyxia’s Lair Boost', sub: summary(c), price: q.total, qty: 1 }); addedToCart(); };
  const price = (g, v) => deltaLabel(optionDelta(c, g, v));
  const surcharge = (g, v) => (optionDelta(c, g, v) > 0 ? price(g, v) : undefined);
  const methodNow = METHOD.options.find((o) => o.value === c.method);
  const headNow = HEAD.options.find((o) => o.value === c.head);
  const picked = chosen(c, EXTRAS);
  const offered = (v) => EXTRAS.available(c).includes(v);
  const items = journeyItems(journey(c), { title: 'Lair cleared, Conqueror earned', art: STEP('loot'), text: <>Onyxia dies on your character, Conqueror of the Lair adds +1 Legacy Point, and every drop for your spec goes to you with {strong('no rolls against others')}, though what drops is random.</> });
  return (
    <div className="lair">
      <header className="lair__head">
        <Breadcrumbs items={[{ label: 'Home', href: '#/' }, { label: 'World of Warcraft: Forever', href: '#/games/wow-forever' }, { label: 'Onyxia’s Lair' }]} />
        <div className="lair__title">
          <h1>WoW Forever Onyxia’s Lair Boost</h1>
          <div className="lair__proof"><span>Excellent&nbsp; 4.9 out of 5 <b aria-hidden="true">★</b> Trustpilot</span><span className="lair__bar" aria-hidden="true" /><span>283 WoW Forever boosts completed</span></div>
        </div>
      </header>
      <div className="lair__grid">
        <section className="lair__config" aria-label="Configure your Onyxia’s Lair run">
          <div className="lair__goal">
            <CountSwitch
              legend={METHOD.label} value={c.method} onValueChange={(v) => change(select(c, METHOD, v))} description={methodNow?.description}
              options={METHOD.options.map((o) => ({ value: o.value, label: o.label, short: surcharge(METHOD, o.value) }))}
            />
          </div>
          <div className="lair__body">
            <div className="lair__art"><span className="lair__chevron" aria-hidden="true" /><img src={ART.cutout} alt="Onyxia, the black dragon, wings spread" decoding="async" /></div>
            <div className="lair__controls">
              <CountSwitch
                legend={HEAD.label} value={c.head} onValueChange={(v) => change(select(c, HEAD, v))} description={headNow?.description}
                options={[{ value: 'not-required', text: 'No', label: 'Not required' }, { value: 'required', text: 'Yes', label: 'Required', short: surcharge(HEAD, 'required') }]}
              />
              <fieldset className="lair__extras">
                <legend>{EXTRAS.label}</legend>
                <div className="lair__addons">
                  {EXTRAS.options.map((o) => (
                    <AddonTile
                      key={o.value} label={o.label} note={o.description} icon={o.icon} checked={picked.includes(o.value)} disabled={!offered(o.value)}
                      price={offered(o.value) ? price(EXTRAS, o.value) : 'Piloted only'}
                      onChange={() => change(select(c, EXTRAS, o.value, !picked.includes(o.value)))}
                    />
                  ))}
                </div>
                {note && <Callout tone="info" className="lair__note">{note}</Callout>}
              </fieldset>
            </div>
          </div>
        </section>
        <aside className="lair__buyslot" aria-label="Your order"><BuyCard c={c} q={q} onChange={change} onBuy={add} /></aside>
        <div className="lair__story">
          <p className="lair__lead">Onyxia down on your character and <strong>every drop for your spec yours</strong>, with her whole loot table open to you.</p>
          <Section id="included" title="What you get">
            <Included
              included={['Onyxia’s Lair cleared, with Onyxia defeated on your character', 'Every drop that fits your spec goes to you, with no rolls against others', 'Conqueror of the Lair achievement, worth +1 Legacy Point', 'Kill credit and any related quest progress on your account']}
              chance={['Which items drop is up to Onyxia’s loot table. Blizzard keeps WoW Forever raid loot hidden until it first drops', 'The Head of Onyxia drops by chance, and it is yours only with Head priority']}
            />
          </Section>
          <Section id="how-it-works" title="How it works"><HowItWorks promise="One run, one black dragon, every spec drop yours." items={items} line={routeLine(items.length, 112, 64)} /></Section>
          <Section id="requirements" title="Requirements">
            <Requirements rows={[['Character level', '60'], ['Attunement', 'Completed, or add Onyxia’s Lair attunement to your order'], ['Region', 'EU or US realms'], ['Account access', 'Piloted: login shared over a secure VPN. Self-play and Remote: no login shared']]} />
          </Section>
          <Section id="more-raids" title="More Phase 1 raids"><Related /></Section>
          <Section id="faq" title="Onyxia’s Lair boost FAQ"><Accordion multiple items={FAQ.map(([title, content]) => ({ value: title, title, content }))} /></Section>
          <Section id="reviews" title="What players say about Overgear"><Reviews /></Section>
          <Section id="why-overgear" title="Why players choose Overgear">
            <ul className="lair-highlights">{WHY_US.map((h) => <li key={h.title}><img src={h.icon} alt="" width="40" height="40" /><div><h3>{h.title}</h3><p>{h.text}</p></div></li>)}</ul>
          </Section>
          <section className="lair-custom" aria-labelledby="lair-custom-title">
            <div><h2 id="lair-custom-title">Create your custom offer</h2><p>Several raids, a fixed schedule or a specific item? Tell us what you need</p></div>
            <p className="lair-custom__reply"><strong><Icon name="Clock" size={20} />2 minutes</strong><span>is our usual reply time</span></p>
            <Button variant="primary" size="lg" label="Request custom offer" onClick={() => go('/info/contact')} />
          </section>
        </div>
      </div>
    </div>
  );
}
