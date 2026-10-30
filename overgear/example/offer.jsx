import { useState } from '../../src/react.js';
import { Button } from '../../src/components/Button.jsx';
import { Card } from '../../src/components/Card.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { SegmentedControl } from '../../src/components/SegmentedControl.jsx';
import { RadioGroup, CheckboxGroup } from '../../src/components/Checks.jsx';
import { Select } from '../../src/components/Select.jsx';
import { TextField } from '../../src/components/TextField.jsx';
import { NumberInput } from '../../src/components/NumberInput.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { useToast } from '../../src/components/Toast.jsx';
import { Bleed } from '../../src/components/Layout.jsx';
import { go } from './util.js';
import { OFFERS, REVIEWS, SERVICES, money, offerOf, gameOf, sold } from './data.js';
import { Page, PageHead, Section, OfferListing, Stars, WishButton } from './ui.jsx';
import { useStore } from './store.jsx';
import { Faq } from './games.jsx';

const MODES = [{ value: 'piloted', label: 'Piloted' }, { value: 'self', label: 'Self-play' }, { value: 'remote', label: 'Remote control' }];
const EXTRAS = [{ value: 'express', label: 'Express start, +$12', price: 12 }, { value: 'stream', label: 'Live stream, +$8', price: 8 }, { value: 'loot', label: 'Priority loot, +$20', price: 20 }];
// the cashback mark from the Overgear UI icons (CashbackBadgeIcon): a gold hexagon with a shield
function CashbackMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <g clipPath="url(#og-cashback-clip)">
        <path fill="url(#og-cashback-gradient)" d="M6.96.242a2.36 2.36 0 0 1 2.08 0l4.494 2.202A2.43 2.43 0 0 1 14.83 4.1l1.11 4.95a2.47 2.47 0 0 1-.463 2.063l-3.11 3.97a2.38 2.38 0 0 1-1.873.918H5.506a2.38 2.38 0 0 1-1.873-.918l-3.11-3.97A2.47 2.47 0 0 1 .06 9.05l1.11-4.95a2.43 2.43 0 0 1 1.296-1.655z" />
        <path fill="#191A29" d="M12.584 4.578c-1.988-.7-3.228-.841-4.585-.841s-2.593.137-4.588.844a.27.27 0 0 0-.182.257c0 5.193 3.52 8.395 4.595 9.25a.28.28 0 0 0 .343.004c.686-.542 3.009-2.563 4.06-5.818a.28.28 0 0 0-.04-.239s-.004-.007-.008-.01a.3.3 0 0 0-.11-.087 10.179 10.179 0 0 0-4.023-.827h-.05a.274.274 0 0 0-.274.271v1.386c0 .148.124.27.274.27h.047a8 8 0 0 1 1.667.174 10.1 10.1 0 0 1-1.714 2.397 10 10 0 0 1-2.707-5.577c.92-.249 1.81-.371 2.71-.371.901 0 1.904.148 2.903.425l.033.011q.766.218 1.353.47a.3.3 0 0 0 .245-.011.28.28 0 0 0 .138-.199q.104-.754.102-1.52a.27.27 0 0 0-.182-.256z" />
      </g>
      <defs>
        <linearGradient id="og-cashback-gradient" x1="2.37" x2="12.153" y1="13.434" y2="2.021" gradientUnits="userSpaceOnUse"><stop stopColor="#B9843D" /><stop offset="0.563" stopColor="#F5D56B" /><stop offset="1" stopColor="#FEFBAD" /></linearGradient>
        <clipPath id="og-cashback-clip"><path fill="#fff" d="M0 0h16v16H0z" /></clipPath>
      </defs>
    </svg>
  );
}
const CASHBACK = 3;
const TRUST = [
  ['ShieldTick', '100% moneyback guarantee', 'The money is held until you confirm the result'],
  ['UserCheck01', 'ID-verified pros', 'Every player passes our selection and checks'],
  ['Lock01', 'Secure payment', 'Cards and wallets are processed by certified providers'],
  ['LifeBuoy01', '24/7 support', 'A human answers in the order chat at any hour'],
];
const DIFFICULTY = [{ value: 'normal', label: 'Normal', k: 0.6 }, { value: 'heroic', label: 'Heroic', k: 1 }, { value: 'mythic', label: 'Mythic', k: 2.2 }];

/** An offer: what it gives, the options that change the price, the purchase panel, details and reviews. */
export function Offer({ id }) {
  const store = useStore();
  const { toast } = useToast();
  const offer = offerOf(id);
  const [mode, setMode] = useState('piloted');
  const [difficulty, setDifficulty] = useState('heroic');
  const [extras, setExtras] = useState([]);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  if (!offer) return <Page><Status status="neutral" title="Offer not found" actionLabel="All games" onAction={() => go('/catalog')} /></Page>;
  const game = gameOf(offer.game);
  const k = DIFFICULTY.find((d) => d.value === difficulty).k;
  const extra = extras.reduce((n, e) => n + EXTRAS.find((x) => x.value === e).price, 0);
  const unit = +(offer.price * k + extra + (mode === 'self' ? -offer.price * 0.1 : 0)).toFixed(2);
  const service = SERVICES.find((s) => s.id === offer.service) || { id: offer.service, label: 'Services' };
  const add = (buy) => {
    store.add({ key: `${offer.id}-${mode}-${difficulty}-${extras.join()}`, title: offer.title, sub: `${MODES.find((m) => m.value === mode).label}, ${difficulty}${extras.length ? `, ${extras.length} extras` : ''}`, price: unit, qty });
    if (buy) go('/checkout');
    else toast({ message: 'Added to the cart', status: 'success', action: { label: 'Open cart', onClick: () => go('/cart') } });
  };
  const related = OFFERS.filter((o) => o.service === offer.service && o.id !== offer.id).slice(0, 3);
  return (
    <Page>
      <PageHead crumbs={[{ label: 'Home', href: '#/' }, { label: game.name, href: `#/games/${game.slug}` }, { label: service.label, href: `#/games/wow?s=${service.id}` }, { label: offer.title }]} title={offer.title} media={<div className="og-art og-art--square" role="img" aria-label={offer.title}>{offer.image ? <img className="og-art__img" src={offer.image} alt="" /> : <Icon name="Image01" size={32} />}</div>}>
        <div className="og-row">
          {offer.badge && <Badge variant="info" label={offer.badge} />}
          <Stars value={offer.rating} reviews={offer.reviews} size="md" />
          <span className="og-rate__text og-rate__text--md"><span className="og-rate__count">{`${sold(offer.sold)} sold`}</span></span>
        </div>
      </PageHead>
      <div className="og-split og-split--right">
        <div className="og-stack og-stack--xl">
          <Card variant="surface" padding={5}>
            <div className="og-stack og-stack--lg">
                <SegmentedControl label="Difficulty" fullWidth size="sm" value={difficulty} onValueChange={setDifficulty} items={DIFFICULTY.map((d) => ({ value: d.value, label: d.label }))} />
                <RadioGroup title="How it is played" value={mode} onValueChange={setMode} options={MODES} />
                <CheckboxGroup title="Extras" value={extras} onValueChange={setExtras} options={EXTRAS.map((e) => ({ value: e.value, label: e.label }))} />
                <NumberInput label="Quantity" min={1} max={10} value={qty} onValueChange={(v) => setQty(v ?? 1)} />
                <TextField label="Note for the booster" multiline minRows={2} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          </Card>
          <div className="og-stack og-stack--xl og-offer-info">
            <Section title="About this offer">
              <ul className="og-bullets">{offer.bullets.map((b) => <li key={b}><Icon name="Check" size={16} />{b}</li>)}</ul>
              <p className="og-text">A verified booster completes the content on your character. You can follow the progress in the order chat, and the money is released only when you confirm the result</p>
            </Section>
            <Section title="Requirements">
              <ul className="og-bullets"><li><Icon name="Check" size={16} />An active game subscription</li><li><Icon name="Check" size={16} />A character at the required level</li><li><Icon name="Check" size={16} />Two-factor authentication is fine: we use a safe handover</li></ul>
            </Section>
            <Section title={<>Reviews <span className="og-count">{REVIEWS.length}</span></>}>
              <List aria-label="Reviews">{REVIEWS.slice(0, 4).map(([n, t]) => <ListItem key={n} avatar={<Avatar alt={n} />} subtitle={t}>{n}</ListItem>)}</List>
            </Section>
          </div>
        </div>
        <div className="og-stack og-sticky">
          <Card variant="surface" padding={5}>
            <div className="og-stack">
              <div className="og-stack">
                <div className="og-pricerow">
                  <p className="og-price og-price--lg">{money(unit * qty)}</p>
                  <Badge variant="secondary" size="lg" label={`Cashback ${CASHBACK}%`} icon={<CashbackMark />} />
                </div>
                {qty > 1 && <p className="og-meta">{`${money(unit)} each`}</p>}
              </div>
              <div className="og-stack">
                <Button className="og-buy" variant="primary" size="lg" width="100%" label="Buy now" icon={<Icon name="ShieldTick" size={24} />} onClick={() => add(true)} />
                <div className="og-buyrow">
                  <Button variant="secondary" width="100%" label="Add to cart" icon={<Icon name="ShoppingCart01" size={24} />} onClick={() => add(false)} />
                  <WishButton id={offer.id} variant="secondary" />
                </div>
              </div>
            </div>
          </Card>
          <Card variant="surface" padding={5}>
            <div className="og-stack og-stack--lg">
              <h2 className="og-h3">Trust and safety</h2>
              <ul className="og-trust">
                {TRUST.map(([icon, t, d]) => (
                  <li key={t}><Icon name={icon} size={24} /><div className="og-stack og-stack--hair"><p className="og-trust__title">{t}</p><p className="og-meta">{d}</p></div></li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>
      {related.length > 0 && <Section title="Similar offers"><OfferListing offers={related} /></Section>}
      <Section title="Questions"><Faq /></Section>
    </Page>
  );
}
