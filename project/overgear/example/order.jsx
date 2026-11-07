// The parts of an order that the checkout, the cart (a page) and the mini-cart (the side panel) have in common. The checkout is the latest base: a change of a line, of the
// summary, of the promo code or of the pay bar is made here, once, and the three follow. project/overgear/tools/check/order.mjs checks that they do.
import { useState } from '../../../src/react.js';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { List, ListItem } from '../../../src/components/List.jsx';
import { Hint } from '../../../src/components/Hint.jsx';
import { Switch } from '../../../src/components/Switch.jsx';
import { Divider } from '../../../src/components/Divider.jsx';
import { Link } from '../../../src/components/Link.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { href } from './util.js';
import { money, offerOf, saleOf, wasPrice } from './data.js';
import { CashbackMark, CashbackTag, CASHBACK_HINT, cashbackOf, CARD_X } from './ui.jsx';
import { useStore } from './store.jsx';


/** A line of the order: the picture, the name and the price, what it is, who sells it and when it comes. */
function CartLine({ item, onRemove, onQty }) {
  const sale = saleOf(offerOf(item.id));
  const [multi] = useState(item.qty > 1);   // a line of several units keeps its stepper while it is on the screen, also at 1
  return (
    <li className="og-line">
      <div className="og-line__pic">{item.image ? <img src={item.image} alt="" /> : <Icon name="Image01" size={24} />}</div>
      <div className="og-line__body">
        <span className="og-line__title">{item.title}</span>
        <p className="og-line__meta">{item.qty > 1 ? `${item.sub} · × ${item.qty}` : item.sub}</p>
        <p className="og-line__meta"><Icon name="User01" size={16} />Sold by Overgear</p>
        {item.eta && <p className="og-line__meta"><Icon name="Clock" size={16} />{`Delivery time: ${item.eta}`}</p>}
        {multi && onQty && <span className="og-line__qty"><NumberInput size="sm" aria-label={`Quantity of ${item.title}`} min={1} value={item.qty} onValueChange={(v) => onQty(Math.max(1, Number(v) || 1))} /></span>}
      </div>
      <div className="og-line__side">
        <span className="og-line__pricebox">
          <span className="og-line__price">{money(item.price * item.qty)}</span>
          {sale && <s className="bui-strike og-line__was">{money(wasPrice(item.price, sale.percent) * item.qty)}</s>}
        </span>
        {onRemove && <IconButton variant="ghost" size="xsm" label={`Remove ${item.title}`} icon={<Icon name="Trash01" size={20} />} onClick={onRemove} />}
      </div>
    </li>
  );
}

/** The promo code: a row of a list that opens a dialog with a field: the text on the left, a chevron on the right. With a code applied it is a row with the code on the right and a cross that takes it off. */
function Promo() {
  const store = useStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  const show = () => { setCode(''); setBad(false); setOpen(true); };
  const apply = () => {
    const ok = code.trim().toUpperCase() === 'WELCOME10';
    setBad(!ok);
    if (!ok) { document.getElementById('og-promo-code')?.focus(); return; }
    store.setPromo('WELCOME10');
    setOpen(false);
    toast({ message: 'Promo code applied: 10% off', status: 'success' });
  };
  return (
    <>
      <List aria-label="Promo code">
        {store.promo ? (
          <ListItem details={<span className="og-row og-row--nowrap">{store.promo}<IconButton variant="ghost" size="xsm" label="Remove the promo code" icon={<Icon name="XClose" size={20} />} onClick={() => store.setPromo('')} /></span>}>Promo code</ListItem>
        ) : (
          <ListItem onClick={show} details={<Icon name="ChevronRight" size={20} />}>Apply promo code</ListItem>
        )}
      </List>
      <Dialog open={open} onOpenChange={setOpen} title="Promo code" primaryAction={<Button variant="primary" type="submit" form="og-promo-form" label="Apply" />}>
        <form id="og-promo-form" className="og-stack og-stack--lg" noValidate onSubmit={(e) => { e.preventDefault(); apply(); }}>
          <TextInput id="og-promo-code" label="Promo code" placeholder="Enter a code" autoComplete="off" value={code} onChange={(e) => { setCode(e.target.value); setBad(false); }} status={bad ? 'error' : undefined} caption={bad ? 'This code does not work' : 'Try WELCOME10'} />
        </form>
      </Dialog>
    </>
  );
}

/** The cashback line: what the order gives back in OG Coins, with a hint. */
function CashbackRow({ amount }) {
  return (
    <div className="og-sum__row og-sum__row--soft">
      <span className="og-sum__label">
        Cashback you will receive
        <Hint label="About the cashback" content={CASHBACK_HINT} />
      </span>
      <span className="og-sum__value og-sum__coins">{cashbackOf(amount)}<CashbackMark /></span>
    </div>
  );
}

// the pay bar is a component of the sublibrary (project/overgear/components): it keeps the room it takes at the bottom of the page by itself
export { PayBar, PayBarContent } from '../components/paybar.jsx';

/** The title of an order page with how many items there are, a secondary number at its side (as the count of the orders): the checkout and the cart have the same. */
export function OrderHead({ title, count, className = '' }) {
  return (
    <div className={`og-stack og-stack--close ${className}`}>
      <h1 className="og-title og-order__title">{title}{!!count && <span className="og-title__count" data-test-id="order-count">{count}</span>}</h1>
    </div>
  );
}

/** The items of the order, each a card of its own, with its quantity and its bin. */
export function ItemLines({ className = '' }) {
  const store = useStore();
  return (
    <ul className={`og-lines og-lines--cards og-lines--surface ${className}`} aria-label="Order items">
      {store.cart.map((i) => <CartLine key={i.key} item={i} onRemove={() => store.remove(i.key)} onQty={(q) => store.setQty(i.key, q)} />)}
    </ul>
  );
}

/** The summary: the items, the promo discount, the fee (when the method is known), the amount, the cashback and the button (with the terms in the checkout), then the promo code row on a card under it. */
export function OrderSummary({ fee, label = 'Amount to pay', amount, action, onAction, pinned = false, terms = false, coins = 0, onCoins }) {
  const store = useStore();
  return (
    <>
      <Card variant="surface" padding={5} style={CARD_X} radius="var(--bui-radius-custom-28)">
        <div className="og-stack og-stack--lg">
          <div className="og-stack">
            <div className="og-sum__row"><span className="og-sum__label">Item(s)</span><span className="og-sum__value">{money(store.subtotal + store.saved)}</span></div>
            {store.saved > 0 && <div className="og-sum__row og-sum__row--discount" data-test-id="sale-discount"><span className="og-sum__label">Sale discount</span><span className="og-sum__value">{`−${money(store.saved)}`}</span></div>}
            {store.discount > 0 && <div className="og-sum__row og-sum__row--discount"><span className="og-sum__label">Promo WELCOME10</span><span className="og-sum__value">{`−${money(store.discount)}`}</span></div>}
            {coins > 0 && <div className="og-sum__row og-sum__row--discount" data-test-id="coins-row"><span className="og-sum__label">OG Coins</span><span className="og-sum__value">{`−${money(coins)}`}</span></div>}
            {fee !== undefined && <div className="og-sum__row"><span className="og-sum__label">Payment fee</span><span className="og-sum__value">{money(fee)}</span></div>}
          </div>
          <Divider />
          <div className="og-stack">
            <div className="og-sum__row og-sum__row--big"><span>{label}</span><span>{money(amount)}</span></div>
            <CashbackRow amount={amount} />
          </div>
          {(!pinned || terms) && (
            <div className="og-stack">
              {!pinned && <Button variant="primary" size="lg" width="100%" label={action} onClick={onAction} />}
              {terms && <p className="og-caption og-caption--legal">By placing an order at overgear.com, you agree to our <Link href={href('/info/terms')}>Terms of Use</Link> and <Link href={href('/info/privacy')}>Privacy Policy</Link>. After your purchase, we may email you offers about products and services similar to your order.</p>}
            </div>
          )}
        </div>
      </Card>
      {onCoins && <CoinsCard on={coins > 0} onChange={onCoins} />}
      <PromoCard />
    </>
  );
}

/** Pay with the OG Coins of the wallet: the most the rules allow (store.coinsMax), one switch. It is not here when the cart can pay none (a sale on every line, a promo code, an empty wallet). */
export function CoinsCard({ on, onChange }) {
  const store = useStore();
  if (!(store.coinsMax > 0)) return null;
  return (
    <Card variant="surface" padding={0} className="og-coins" data-test-id="coins-card">
      <div className="og-coins__row">
      <span className="og-coins__label">{`Use ${store.coinsMax.toFixed(2)} OG Coins`}<CashbackMark size={20} /></span>
      <span className="og-coins__value">{money(store.coinsMax)}</span>
      <Switch aria-label="Pay with OG Coins" checked={on} onCheckedChange={onChange} />
      </div>
    </Card>
  );
}

/** The support button of the top of the checkout and of the payment results: an icon and the word on a secondary background (a phone has the icon alone in the bar); it opens the chat of the support. */
export function SupportButton() {
  const { toast } = useToast();
  return <span className="og-checkout__support"><Button variant="secondary" size="sm" label="Support" icon={<Icon name="MessageChatCircle" size={20} />} onClick={() => toast({ message: 'The support chat opens here' })} /></span>;
}
export function useSupportAction() {
  const { toast } = useToast();
  return { label: 'Contact Support', icon: <Icon name="MessageChatCircle" size={24} />, onClick: () => toast({ message: 'The support chat opens here' }) };
}

/** The promo code row on a card of its own. */
export function PromoCard() {
  return <Card variant="surface" padding={0} className="og-coupon"><Promo /></Card>;
}
