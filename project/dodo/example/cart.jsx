// The cart: a dialog over the page with the lines, the steppers and the total, and the checkout page with the form of the order.
import { useState } from '../../../src/react.js';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { Selector } from '../../../src/components/Selector.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { useFieldErrors } from '../../../src/use-field-errors.js';
import { Form, FormRow } from '../../../src/components/Form.jsx';
import { money } from '../components/money.js';
import { imageOf } from './menu-data.js';
import { go, href } from './util.js';
import { useStore } from './store.jsx';

function Line({ line }) {
  const store = useStore();
  return (
    <li className="dd-line">
      <span className="dd-line__pic">{line.img ? <img src={imageOf(line.img, 146)} alt="" /> : <span aria-hidden="true">🍕</span>}</span>
      <span className="dd-line__text"><b>{line.name}</b>{line.note && <small>{line.note}</small>}</span>
      <span className="dd-line__qty">
        <IconButton variant="secondary" size="sm" shape="full" label="Меньше" icon={<Icon name="Minus" size={16} />} onClick={() => store.setQty(line.key, line.qty - 1)} />
        <span aria-live="polite">{line.qty}</span>
        <IconButton variant="secondary" size="sm" shape="full" label="Больше" icon={<Icon name="Plus" size={16} />} onClick={() => store.setQty(line.key, line.qty + 1)} />
      </span>
      <span className="dd-line__price">{money(line.price * line.qty)}</span>
    </li>
  );
}

export function CartDialog() {
  const store = useStore();
  return (
    <Dialog open={store.open} onOpenChange={store.setOpen} title="Корзина" subtitle={store.count ? `${store.count} шт на ${money(store.total)}` : undefined}
      primaryAction={store.count ? <Button variant="primary" size="lg" shape="full" width="100%" label={`К оформлению · ${money(store.total)}`} onClick={() => { store.setOpen(false); go('/checkout'); }} data-testid="dd-checkout" /> : undefined}>
      {store.count ? <ul className="dd-lines">{store.cart.map((l) => <Line key={l.key} line={l} />)}</ul>
        : <Status status="neutral" title="Пока пусто" description="Выберите что-нибудь из меню" actionLabel="В меню" actionVariant="secondary" onAction={() => store.setOpen(false)} />}
    </Dialog>
  );
}

const WHEN = [{ value: 'asap', label: 'Как можно скорее' }, { value: '1h', label: 'Через час' }, { value: '2h', label: 'Через два часа' }];

export function Checkout() {
  const store = useStore();
  const [done, setDone] = useState(false);
  const [pay, setPay] = useState('card');
  const [when, setWhen] = useState('asap');
  const [v, setV] = useState({ name: '', phone: '', address: '' });
  // the errors are the ones of the fields (status and caption), shown on Pay; the form is novalidate, so the browser draws no bubble of its own
  const form = useFieldErrors({
    name: v.name.trim() ? '' : 'Введите имя',
    phone: v.phone.replace(/\D/g, '').length >= 10 ? '' : 'Введите номер телефона',
    address: v.address.trim() ? '' : 'Введите адрес доставки',
  });
  const set = (key) => (e) => setV((s) => ({ ...s, [key]: e.target.value }));
  const send = (e) => { e.preventDefault(); form.reveal(); if (!v.name.trim() || v.phone.replace(/\D/g, '').length < 10 || !v.address.trim()) return; setDone(true); };
  if (done) return <main className="dd-wrap dd-page"><Status status="success" title="Заказ оформлен" description="Это пример: ничего не отправлено" actionLabel="В меню" onAction={() => { store.clear(); go('/'); }} /></main>;
  if (!store.count) return <main className="dd-wrap dd-page"><Status status="neutral" title="В корзине пусто" description="Выберите что-нибудь из меню" actionLabel="В меню" onAction={() => go('/')} /></main>;
  return (
    <main className="dd-wrap dd-page">
      <a className="dd-back" href={href('/')}>← В меню</a>
      <h1>Оформление заказа</h1>
      <div className="dd-checkout">
        <Form onSubmit={send}>
          <FormRow>
            <TextInput label="Имя" placeholder="Как к вам обращаться" autoComplete="name" value={v.name} {...form.field('name', { onChange: set('name') })} />
            <TextInput label="Телефон" placeholder="+7 900 000-00-00" type="tel" autoComplete="tel" value={v.phone} {...form.field('phone', { onChange: set('phone') })} />
          </FormRow>
          <TextInput label="Адрес доставки" placeholder="Улица, дом, квартира" autoComplete="street-address" value={v.address} {...form.field('address', { onChange: set('address') })} />
          <Selector label="Когда доставить" options={WHEN} value={when} onValueChange={setWhen} />
          <SegmentedControl label="Оплата" fullWidth shape="full" items={[{ value: 'card', label: 'Картой онлайн' }, { value: 'cash', label: 'Наличными' }]} value={pay} onValueChange={setPay} />
          <Button type="submit" variant="primary" size="lg" shape="full" width="100%" label={`Оплатить ${money(store.total)}`} />
        </Form>
        <aside className="dd-summary" aria-label="Order">
          <h2>Ваш заказ</h2>
          <ul className="dd-lines">{store.cart.map((l) => <Line key={l.key} line={l} />)}</ul>
          <p className="dd-summary__total"><span>Итого</span><b>{money(store.total)}</b></p>
        </aside>
      </div>
    </main>
  );
}
