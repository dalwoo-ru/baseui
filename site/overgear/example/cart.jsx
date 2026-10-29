import { useState } from '../../../src/react.js';
import { Breadcrumbs } from '../../../src/components/Breadcrumbs.jsx';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { TextField } from '../../../src/components/TextField.jsx';
import { Select } from '../../../src/components/Select.jsx';
import { RadioGroup, Checkbox } from '../../../src/components/Checks.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { List, ListItem } from '../../../src/components/List.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Banner } from '../../../src/components/Banner.jsx';
import { Divider } from '../../../src/components/Divider.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go } from './util.js';
import { money, PAYMENTS } from './data.js';
import { Page, PageHead, Section, OfferCard } from './ui.jsx';
import { OFFERS } from './data.js';
import { useStore } from './store.jsx';

function Summary({ children, action }) {
  const store = useStore();
  return (
    <Card variant="surface" padding={5}>
      <div className="og-stack og-stack--lg og-sticky">
        <h2 className="og-h3">Order summary</h2>
        <div className="og-stack">
          {children}
          <div className="og-row og-row--between"><span className="og-meta">Subtotal</span><span className="og-text">{money(store.subtotal)}</span></div>
          {store.discount > 0 && <div className="og-row og-row--between"><span className="og-meta">Promo WELCOME10</span><span className="og-text">{`−${money(store.discount)}`}</span></div>}
          <Divider />
          <div className="og-row og-row--between"><strong className="og-text">Total</strong><strong className="og-price">{money(store.total)}</strong></div>
        </div>
        {action}
      </div>
    </Card>
  );
}

export function Cart() {
  const store = useStore();
  const [code, setCode] = useState(store.promo);
  const [bad, setBad] = useState(false);
  if (!store.cart.length) {
    return (
      <Page>
        <Status status="neutral" icon={<Icon name="ShoppingCart01" size={28} />} title="Your cart is empty" description="Pick a game and add a service to start" actionLabel="Browse games" onAction={() => go('/games')} />
        <Section title="Popular right now"><div className="og-grid og-grid--cards">{OFFERS.slice(0, 3).map((o) => <OfferCard key={o.id} offer={o} />)}</div></Section>
      </Page>
    );
  }
  const apply = () => { const ok = code.trim().toUpperCase() === 'WELCOME10'; setBad(!ok && !!code); store.setPromo(ok ? 'WELCOME10' : ''); };
  return (
    <Page>
      <PageHead crumbs={[{ label: 'Home', href: '#/' }, { label: 'Cart' }]} title="Cart" />
      <div className="og-split og-split--right">
        <div className="og-stack og-stack--lg">
          <Card variant="surface" padding={5}>
            <ul className="og-cart" aria-label="Cart items">
              {store.cart.map((i) => (
                <li key={i.key} className="og-cart__item">
                  <div className="og-stack og-stack--tight">
                    <span className="og-h3">{i.title}</span>
                    <span className="og-meta">{i.sub}</span>
                  </div>
                  <span className="og-price og-cart__price">{money(i.price * i.qty)}</span>
                  <div className="og-row og-row--nowrap og-cart__qty">
                    <NumberInput label="Quantity" size="sm" min={1} max={10} value={i.qty} onValueChange={(v) => store.setQty(i.key, v ?? 1)} />
                    <IconButton variant="ghost" label={`Remove ${i.title}`} icon={<Icon name="Trash01" size={20} />} onClick={() => store.remove(i.key)} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <div className="og-stack">
            <div className="og-promo"><TextField label="Promo code" value={code} onChange={(e) => setCode(e.target.value)} status={bad ? 'error' : undefined} caption={bad ? 'This code does not work' : store.promo ? 'Applied: 10% off' : 'Try WELCOME10'} /><Button variant="secondary" size="lg" textSize={16} label="Apply" onClick={apply} /></div>
          </div>
        </div>
        <Summary action={<Button variant="primary" size="lg" width="100%" label="Secure checkout" onClick={() => go('/checkout')} />} />
      </div>
    </Page>
  );
}

export function Checkout() {
  const store = useStore();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: store.user?.email || '', discord: '', character: '', method: 'card', agree: false });
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  const [tried, setTried] = useState(false);
  if (!store.cart.length) return <Page><Status status="neutral" title="Nothing to pay for" description="Your cart is empty" actionLabel="Browse games" onAction={() => go('/games')} /></Page>;
  const bad = { email: !form.email.includes('@'), agree: !form.agree };
  const pay = () => {
    setTried(true);
    if (bad.email || bad.agree) return;
    const order = store.placeOrder(form);
    toast({ message: 'Payment received', status: 'success' });
    go(`/order/${order.id}`);
  };
  return (
    <Page>
      <PageHead crumbs={[{ label: 'Home', href: '#/' }, { label: 'Cart', href: '#/cart' }, { label: 'Checkout' }]} title="Checkout" />
      <div className="og-split og-split--right">
        <div className="og-stack og-stack--lg">
          <Card variant="surface" padding={5}>
            <div className="og-stack">
              <h2 className="og-h3">Contacts</h2>
              <TextField label="Email" type="email" value={form.email} onChange={set('email')} status={tried && bad.email ? 'error' : undefined} caption={tried && bad.email ? 'Enter an email we can send the receipt to' : 'The receipt and the order chat link go here'} />
              <TextField label="Discord or Telegram, optional" value={form.discord} onChange={set('discord')} caption="The booster can reach you faster" />
            </div>
          </Card>
          <Card variant="surface" padding={5}>
            <div className="og-stack og-stack--lg">
              <h2 className="og-h3">Payment</h2>
              <RadioGroup title="Method" value={form.method} onValueChange={set('method')} options={[{ value: 'card', label: 'Card' }, { value: 'paypal', label: 'PayPal' }, { value: 'apple', label: 'Apple Pay or Google Pay' }, { value: 'sepa', label: 'SEPA transfer' }]} />
              {form.method === 'card' && <div className="og-grid" style={{ '--og-min': '180px' }}><TextField label="Card number" /><TextField label="Expiry" /><TextField label="CVC" /></div>}
              <p className="og-meta">{PAYMENTS.join(' · ')}</p>
            </div>
          </Card>
          <Checkbox label="I accept the terms and the refund policy" checked={form.agree} onCheckedChange={set('agree')} error={tried && bad.agree} />
          {tried && bad.agree && <Banner status="error" title="Accept the terms to continue">The order cannot be paid until you agree</Banner>}
        </div>
        <Summary action={<Button variant="primary" size="lg" width="100%" label={`Pay ${money(store.total)}`} onClick={pay} />}>
          <ul className="og-bullets">{store.cart.map((i) => <li key={i.key}>{`${i.qty} × ${i.title}`}</li>)}</ul>
        </Summary>
      </div>
    </Page>
  );
}

export function OrderDone({ id }) {
  const store = useStore();
  const order = store.orders.find((o) => o.id === id);
  if (!order) return <Page><Status status="neutral" title="Order not found" actionLabel="My orders" onAction={() => go('/account?tab=orders')} /></Page>;
  return (
    <Page>
      <Status status="success" title={`Thank you! Order ${order.id} is paid`} description="A booster will start within the hour. You can follow it in the order chat" actionLabel="My orders" onAction={() => go('/account?tab=orders')} />
      <Card variant="surface" padding={5}>
        <div className="og-stack">
          <h2 className="og-h3">What you bought</h2>
          <ul className="og-bullets">{order.items.map((i) => <li key={i.title}>{`${i.qty} × ${i.title}, ${money(i.price * i.qty)}`}</li>)}</ul>
          <Divider />
          <div className="og-row og-row--between"><strong className="og-text">Total</strong><strong className="og-price">{money(order.total)}</strong></div>
        </div>
      </Card>
    </Page>
  );
}
