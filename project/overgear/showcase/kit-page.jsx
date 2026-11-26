// The Kit page of the showcase: the parts of the Overgear UI factory drawn on baseui, each one working (the quantity prices its tiers, the range moves, the timer runs).
import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Callout, Mark, Quantity, RangeField, OfferCard, SellerBlock, PromoBanner, TrustFactorBlock, CountdownTimer, CALLOUT_TONES, MARK_TONES } from '../components/kit.jsx';
import { priceOf } from '../components/kit-core.js';

const TIERS = [{ quantity: 100, rate: 5 }, { quantity: 500, rate: 10 }, { quantity: 1000, rate: 15 }];
const TEXT = { info: 'Delivery starts after the order is confirmed', warning: 'Prices change at server reset', success: 'Your gold has been delivered', error: 'Payment failed, try another method', preorder: 'Delivery starts in 11d 10h 42m', gold: 'Order the full 1–60 to unlock it', blue: 'Server maintenance on Tuesday' };
const SELLER = { nick: 'GoldKnight', online: true, rating: 4.9, sales: 12480 };

const Part = ({ name, children }) => (
  <section className="ov-part" data-kit={name}>
    <h3 className="ov-part__title">{name}</h3>
    {children}
  </section>
);

export function Kit() {
  const [qty, setQty] = useState(250);
  const [lvl, setLvl] = useState([1, 60]);
  const ends = Date.now() + 3 * 3600_000 + 45 * 60_000;
  return (
    <div className="ov-kit">
      <Part name="Callout">
        <div className="ov-kit__stack">{CALLOUT_TONES.map((t) => <Callout key={t} tone={t} title={t[0].toUpperCase() + t.slice(1)}>{TEXT[t]}</Callout>)}</div>
      </Part>
      <Part name="Mark">
        <div className="ov-kit__row">{MARK_TONES.map((t) => <Mark key={t} tone={t}>{t}</Mark>)}</div>
      </Part>
      <Part name="Quantity">
        <div className="ov-kit__narrow">
          <Quantity value={qty} onValueChange={setQty} min={1} max={2000} label="Gold, thousands" unit="gold" presets={[100, 250, 500, 1000]} tiers={TIERS} />
          <p className="ov-kit__sum" data-kit-total>Total <b>€{priceOf(1.8, qty, TIERS).toFixed(2)}</b></p>
        </div>
      </Part>
      <Part name="Range">
        <div className="ov-kit__narrow"><RangeField value={lvl} onValueChange={setLvl} min={1} max={60} labelStart="Your level" labelEnd="Target level" /></div>
      </Part>
      <Part name="Offer card and seller">
        <div className="ov-kit__stack">
          <OfferCard featured price="$1.80" per="per 1,000 gold" attributes={[{ title: 'Firemaw', description: 'EU' }, { title: 'Horde', description: 'Faction' }, { title: '10 min', description: 'Delivery' }]} seller={SELLER} bonus={<Mark tone="offer">+5,000 gold</Mark>} action={<Button variant="primary" label="Buy" />} />
          <OfferCard price="$2.10" per="per 1,000 gold" attributes={[{ title: 'Whitemane', description: 'US' }, { title: 'Alliance' }]} seller={{ ...SELLER, nick: 'QuietMerchant', online: false, rating: 4.1, sales: 12 }} action={<Button variant="secondary" label="Buy" />} />
          <SellerBlock seller={SELLER} />
        </div>
      </Part>
      <Part name="Countdown">
        <p className="ov-kit__row"><CountdownTimer endsAt={ends} /><CountdownTimer endsAt={ends} hideIcon /></p>
      </Part>
      <Part name="Promo banner">
        <div className="ov-kit__stack">
          <PromoBanner title="Anniversary realms are live" text="Stock up before launch weekend" cta="See bundles" href="example/#/games/wow-forever" endsAt={ends} />
          <PromoBanner title="Bundle and save 15%" text="Gold plus a raid carry in one order" cta="View bundle" href="example/#/games/wow-forever" hue={170} />
        </div>
      </Part>
      <Part name="Trust block">
        <TrustFactorBlock rating={4.9} reviews={48210} items={[{ icon: 'ShieldTick', title: 'Money-back guarantee', text: 'Refund if the order is not done' }, { icon: 'Clock', title: 'Fast delivery', text: 'Most orders start in minutes' }, { icon: 'MessageChatCircle', title: '24/7 support', text: 'A person answers in chat' }]} />
      </Part>
    </div>
  );
}
