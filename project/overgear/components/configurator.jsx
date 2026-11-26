// The blocks of the configurator page of Overgear (the product page "Onyxia's Lair" and the pages like it), taken from the Overgear UI factory and drawn on baseui:
// the switch with the price pills, the region buttons, the tile of an add-on, the route of "How it works" and the in-game tooltip of an item. They depend on baseui only,
// never on the example; the colors are the `--og-*` tokens of overgear.css and the styles are in components/configurator.css.
import { cx, useId } from '../../../src/react.js';
import { Token } from '../../../src/components/Token.jsx';
import { SelectableCard } from '../../../src/components/Card.jsx';
import { Icon } from '../../../src/components/Icon.jsx';

/** One choice out of a few as equal outline buttons (the "count switch" of the factory), with an optional price pill on the top edge of a button. `options`: { value, text, label, short }. */
export function CountSwitch({ legend, options, value, onValueChange, description, className }) {
  const pills = options.some((o) => o.short);
  return (
    <fieldset className={cx('og-count', pills && 'og-count--pills', className)}>
      <legend className="og-count__legend">{legend}</legend>
      <div className="og-count__list" style={{ '--og-count-n': options.length }}>
        {options.map((o) => (
          <Token
            key={o.value} action="press" size="sm" className="og-count__item" data-on={o.value === value ? '' : undefined} aria-pressed={o.value === value}
            aria-label={o.short ? `${o.label}, ${o.short}` : o.label} onClick={() => onValueChange(o.value)}
          >
            {o.text ?? o.label}
            {o.short && <span className="og-count__pill" aria-hidden="true">{o.short}</span>}
          </Token>
        ))}
      </div>
      {description && <p className="og-count__note" aria-live="polite">{description}</p>}
    </fieldset>
  );
}

const FLAG = { eu: './assets/lair/flag-eu.svg', us: './assets/lair/flag-us.svg' };

/** The region as two flag buttons, the legend beside them. `options`: { value, label, price }. */
export function RegionSelect({ legend = 'Region', options, value, onChange }) {
  return (
    <fieldset className="og-region">
      <legend className="og-region__legend">{legend}</legend>
      <div className="og-region__list">
        {options.map((o) => (
          <Token key={o.value} action="press" size="sm" className="og-region__item" data-on={o.value === value ? '' : undefined} aria-pressed={o.value === value} disabled={o.disabled} onClick={() => onChange(o.value)}>
            <span className="og-region__label">
              <img src={o.flag || FLAG[o.value]} alt="" width="20" height="20" />
              {o.label}
              {o.price !== undefined && <span className="og-region__price">{o.price}</span>}
            </span>
          </Token>
        ))}
      </div>
    </fieldset>
  );
}

/** An add-on as a row card: its picture with the add mark (a plus until it is added, a check once it is), the name and its line, the price on the right. Not offered with the
    choices made: dimmed, and its price says why. It is a checkbox, so a keyboard and a screen reader reach it. */
export function AddonTile({ label, note, icon, price, checked, disabled, onChange }) {
  return (
    <SelectableCard label={label} checked={checked} disabled={disabled} onCheckedChange={onChange} padding={0} className={cx('og-addon', disabled && 'og-addon--off')} data-test-id={`addon-${label}`}>
      <span className="og-addon__row">
        <span className="og-addon__icon">
          <img src={icon} alt="" width="36" height="36" />
          <span className="og-addon__mark" aria-hidden="true"><Icon name={checked ? 'Check' : 'Plus'} size={12} weight={3} /></span>
        </span>
        <span className="og-addon__text">
          <span className="og-addon__head"><strong>{label}</strong><span className="og-addon__price">{price}</span></span>
          {note && <small>{note}</small>}
        </span>
      </span>
    </SelectableCard>
  );
}

const PIN_TIP = 112;
const DROP = 64;
/** "How it works" as a route: numbered waypoints on a winding dotted line, the result last (gold when it is sure, dashed when it is a chance). `items` come from `journeyItems`. */
export function HowItWorks({ promise, items, line }) {
  const id = useId();
  return (
    <div className="og-how" data-how="route">
      {promise && <p className="og-how__promise">{promise}</p>}
      <div className="og-how__card">
        <div className="og-how__route">
          <svg aria-hidden="true" viewBox={`0 0 1000 ${PIN_TIP + DROP + 8}`} preserveAspectRatio="none" className="og-how__line">
            <path d={line.line} className="og-how__path" />
            <path d={line.last} className={cx('og-how__path', items.at(-1).tone === 'gold' ? 'og-how__path--gold' : '')} />
          </svg>
          <ol className="og-how__steps" style={{ '--og-how-n': items.length }} aria-labelledby={id}>
            {items.map((item) => (
              <li key={item.n} className={cx('og-how__step', item.n % 2 === 1 && 'og-how__step--low')} data-tone={item.tone}>
                <span className="og-how__pin">
                  <span className="og-how__drop" aria-hidden="true" />
                  <img src={item.art} alt={item.alt ?? ''} width="96" height="96" loading="lazy" className={cx('og-how__art', item.artFit === 'cover' && 'og-how__art--cover')} />
                </span>
                <div className="og-how__copy">
                  <h3 className="og-how__title"><span className="og-how__n">{item.n}</span> {item.title}</h3>
                  <p className="og-how__say">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <span id={id} hidden>How it works</span>
    </div>
  );
}

/** The quality colors of an item of the game, 0 poor to 5 legendary. */
export const QUALITY = ['og-q--poor', 'og-q--common', 'og-q--uncommon', 'og-q--rare', 'og-q--epic', 'og-q--legendary'];

/** The tooltip of an item as the game draws it: near-black navy under a thin silver frame, the name in its quality color, the lines of the game. `lines`: { text, right, tone }. */
export function ItemTooltip({ name, quality, lines }) {
  return (
    <div className="og-tip" role="tooltip">
      <p className={cx('og-tip__name', QUALITY[quality] || QUALITY[1])}>{name}</p>
      {lines.map((l, i) => (
        <p key={i} className={cx(l.right && 'og-tip__split', l.tone && `og-tip__${l.tone}`)}><span>{l.text}</span>{l.right && <span>{l.right}</span>}</p>
      ))}
    </div>
  );
}
