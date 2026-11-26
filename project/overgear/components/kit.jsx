// The kit of Overgear: the small parts of the Overgear UI factory (callouts, marks, the quantity with tiers, the range of two numbers, the offer card with its seller, the countdown,
// the promo banner and the trust block), drawn on baseui. They depend on baseui only, the colors are the `--og-*` tokens of overgear.css, the styles are in components/kit.css,
// the logic (tiers, countdown, range) is in components/kit-core.js.
import { cx, useState, useEffect } from '../../../src/react.js';
import { Token } from '../../../src/components/Token.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { Slider } from '../../../src/components/Slider.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Avatar, AvatarStatusDot } from '../../../src/components/Avatar.jsx';
import { discountFor, nextTier, clampQuantity, countdownText, normalizeRange } from './kit-core.js';

export const CALLOUT_TONES = ['info', 'warning', 'success', 'error', 'preorder', 'gold', 'blue'];
const CALLOUT_ICON = { info: 'InfoCircle', warning: 'AlertTriangle', success: 'CheckCircle', error: 'AlertCircle', preorder: 'Clock', gold: 'Star01', blue: 'InfoCircle' };

/** A note with a bar of its tone on the left and a tone that fades to the right. `tone`: info, warning, success, error, preorder, gold, blue. */
export function Callout({ tone = 'info', title, children, icon, className, ...rest }) {
  return (
    <div role="note" className={cx('og-callout', className)} data-tone={tone} {...rest}>
      <Icon name={icon || CALLOUT_ICON[tone]} size={20} className="og-callout__icon" />
      <div className="og-callout__body">
        {title && <p className="og-callout__title">{title}</p>}
        {children && <p className="og-callout__text">{children}</p>}
      </div>
    </div>
  );
}

export const MARK_TONES = ['offer', 'preorder', 'cashback', 'free', 'brand', 'success', 'warning', 'info', 'neutral'];

/** A mark of the factory: a short plate of a tone (offer, preorder, cashback, free, brand, success, warning, info, neutral). Not interactive. */
export function Mark({ tone = 'brand', icon, children, className, ...rest }) {
  return <span className={cx('og-mark', className)} data-tone={tone} {...rest}>{icon && <Icon name={icon} size={14} />}{children}</span>;
}

/** An amount with presets and the tiers of its discount: the number input, the preset buttons, and a line that says the discount it has and what the next tier gives. `tiers`: [{ quantity, rate }]. */
export function Quantity({ value, onValueChange, min = 1, max = 1000, step = 1, label = 'Amount', unit, presets = [], tiers = [], className }) {
  const rate = discountFor(value, tiers);
  const next = nextTier(value, tiers);
  const set = (v) => onValueChange(clampQuantity(v, min, max, step));
  return (
    <div className={cx('og-qty', className)}>
      <NumberInput label={label} value={value} min={min} max={max} step={step} suffix={unit} onValueChange={(v) => v != null && set(v)} onValueCommitted={(v) => v != null && set(v)} />
      {presets.length > 0 && (
        <div className="og-qty__presets" role="group" aria-label={`${label}, presets`}>
          {presets.map((p) => <Token key={p} action="press" size="sm" className="og-qty__preset" data-on={p === value ? '' : undefined} aria-pressed={p === value} onClick={() => set(p)}>{p.toLocaleString('en-US')}</Token>)}
        </div>
      )}
      {tiers.length > 0 && (
        <p className="og-qty__tier" aria-live="polite" data-reached={rate ? '' : undefined}>
          {rate ? <Mark tone="offer">−{rate}%</Mark> : null}
          <span>{next ? `${rate ? `You save ${rate}%. ` : ''}Order ${next.quantity.toLocaleString('en-US')}${unit ? ` ${unit}` : ''} to save ${next.rate}%` : `Best price: you save ${rate}%`}</span>
        </p>
      )}
    </div>
  );
}

/** Two numbers on one track (from and to) with their labels. `value` is [from, to]. */
export function RangeField({ value, onValueChange, min = 1, max = 60, labelStart = 'From', labelEnd = 'To', className }) {
  const [from, to] = normalizeRange(value, min, max);
  return (
    <div className={cx('og-range', className)}>
      <div className="og-range__ends">
        <p className="og-range__end"><span className="og-range__label">{labelStart}</span><b>{from}</b></p>
        <p className="og-range__end og-range__end--to"><span className="og-range__label">{labelEnd}</span><b>{to}</b></p>
      </div>
      <Slider range min={min} max={max} value={[from, to]} onValueChange={(v) => onValueChange(normalizeRange(v, min, max))} thumbLabels={[labelStart, labelEnd]} />
    </div>
  );
}

/** The seller of an offer: avatar with the dot of presence, the nick, the rating and the sales. `seller`: { nick, online, rating, sales }. */
export function SellerBlock({ seller, className }) {
  return (
    <div className={cx('og-seller', className)}>
      <Avatar name={seller.nick} size="md" tooltip={false} status={<AvatarStatusDot variant={seller.online ? 'success' : 'neutral'} label={seller.online ? 'Online' : 'Offline'} />} />
      <div className="og-seller__text">
        <p className="og-seller__nick">{seller.nick}</p>
        <p className="og-seller__meta"><Icon name="Star01" size={14} />{seller.rating.toFixed(1)}<span aria-hidden="true">·</span>{seller.sales.toLocaleString('en-US')} sales</p>
      </div>
    </div>
  );
}

/** One offer of the marketplace as a row: the attributes, the seller, the price and the buy button. `attributes`: [{ title, description }]; `action`: the button. */
export function OfferCard({ price, per, attributes = [], seller, featured, bonus, action, className }) {
  return (
    <article className={cx('og-offer', className)} data-featured={featured ? '' : undefined}>
      <ul className="og-offer__attrs">
        {attributes.map((a) => <li key={a.title} className="og-offer__attr"><b>{a.title}</b>{a.description && <span>{a.description}</span>}</li>)}
      </ul>
      {seller && <SellerBlock seller={seller} className="og-offer__seller" />}
      <div className="og-offer__buy">
        <p className="og-offer__price"><b>{price}</b>{per && <span>{per}</span>}</p>
        {bonus}
        {action}
      </div>
    </article>
  );
}

/** The time left to `endsAt` (ms since the epoch), once a second. */
export function CountdownTimer({ endsAt, hideIcon, className }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = endsAt - now;
  return <span className={cx('og-timer', className)}>{!hideIcon && <Icon name="Clock" size={16} />}<time>{countdownText(left)}</time></span>;
}

/** A banner of a promotion: the words, a countdown when it ends, a button. `hue` turns the color of its gradient. */
export function PromoBanner({ title, text, cta, href, endsAt, hue, className }) {
  return (
    <section className={cx('og-promo', className)} style={hue != null ? { '--og-promo-hue': hue } : undefined}>
      <div className="og-promo__text">
        <h3 className="og-promo__title">{title}</h3>
        {text && <p className="og-promo__lead">{text}</p>}
        {endsAt && <p className="og-promo__ends">Ends in <CountdownTimer endsAt={endsAt} hideIcon /></p>}
      </div>
      <Button variant="primary" size="md" label={cta} href={href} />
    </section>
  );
}

/** The score of the reviews and the reasons to trust the store. `items`: [{ icon, title, text }]. */
export function TrustFactorBlock({ rating, reviews, items = [], className }) {
  return (
    <section className={cx('og-trust', className)}>
      <p className="og-trust__score"><b>{rating.toFixed(1)}</b><span><Icon name="Star01" size={16} />{reviews.toLocaleString('en-US')} reviews</span></p>
      <ul className="og-trust__list">
        {items.map((it) => <li key={it.title} className="og-trust__item"><Icon name={it.icon} size={20} /><div><p className="og-trust__title">{it.title}</p><p className="og-trust__text">{it.text}</p></div></li>)}
      </ul>
    </section>
  );
}
