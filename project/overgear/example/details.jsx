// The second step of a purchase: what the booster needs to know about the order. The offer keeps only what changes the price (and what has a value already);
// everything else is asked here, once, after "Buy now": the character, the contact, the loot rule, the time of the run, a note. Then the payment.
import { useState } from '../../../src/react.js';
import { Status } from '../../../src/components/Status.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { TextAreaInput } from '../../../src/components/TextAreaInput.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
import { DateInput } from '../../../src/components/Calendar.jsx';
import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { Token } from '../../../src/components/Token.jsx';
import { Form, FormRow } from '../../../src/components/Form.jsx';
import { useFieldErrors } from '../../../src/use-field-errors.js';
import { go, useMedia } from './util.js';
import { CheckoutFrame } from './cart.jsx';
import { OrderSummary, PayBar, ItemLines } from './order.jsx';
import { Page } from './ui.jsx';
import { useStore } from './store.jsx';

export const LOOT = [{ value: 'group', label: 'Group loot' }, { value: 'personal', label: 'Personal loot' }, { value: 'master', label: 'Master loot' }];
const DAYS = [{ value: 'today', label: 'Today' }, { value: 'tomorrow', label: 'Tomorrow' }];
const TIMES = ['22:30', '22:45', '23:00', '23:30', '23:45'].map((v) => ({ value: v, label: v }));

/** Klarna splits a larger purchase into monthly parts: from this amount an offer has it, and its button says the price of a month. */
export const KLARNA_FROM = 60;
export const KLARNA_MONTHS = 6;
export const klarnaMonthly = (amount) => (amount >= KLARNA_FROM ? +(amount / KLARNA_MONTHS).toFixed(2) : null);

export function Details() {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const saved = store.details || {};
  const [name, setName] = useState(saved.name || '');
  const [discord, setDiscord] = useState(saved.discord || '');
  const [loot, setLoot] = useState(saved.loot || 'group');
  const [day, setDay] = useState(saved.day || 'today');
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(saved.time || '22:30');
  const [note, setNote] = useState(saved.note || '');
  const form = useFieldErrors({ name: name.trim() ? '' : 'Enter the name of the character' });
  const next = () => {
    form.reveal();
    if (!name.trim()) return;
    store.setDetails({ name: name.trim(), discord: discord.trim(), loot, day: date ? 'date' : day, time, note: note.trim() });
    go('/checkout');
  };
  if (!store.cart.length) {
    return <CheckoutFrame title="Order details" counted={false}><Page><Status status="neutral" title="Nothing to order" description="Your cart is empty" actionLabel="Browse games" onAction={() => go('/catalog')} /></Page></CheckoutFrame>;
  }
  return (
    <CheckoutFrame title="Order details" counted={false}>
      <div className="og-co">
        <div className="og-stack og-stack--xl og-co__main" data-test-id="details">
          <div className="og-stack">
            <ItemLines />
          </div>
          <div className="og-stack">
            <h2 className="og-h2">Your character</h2>
            <Form>
              <FormRow>
                <TextInput label="Character name" value={name} {...form.field('name', { onChange: (e) => setName(e.target.value) })} />
                <TextInput label="Discord username" value={discord} caption="The booster writes here to agree on a start" onChange={(e) => setDiscord(e.target.value)} />
              </FormRow>
            </Form>
          </div>
          <div className="og-stack">
            <h2 className="og-h2">The run</h2>
            <SelectInput label="Loot options" options={LOOT} value={loot} onValueChange={setLoot} />
            <div className="og-stack og-stack--tight" data-test-id="offer-slot">
              <TokenGroup title={<span className="og-slottitle">Select raid slot<span className="og-slottitle__note">8 spots left in this run</span></span>}>
                {DAYS.map((d) => <Token key={d.value} pressed={!date && day === d.value} onPressedChange={() => { setDay(d.value); setDate(null); }}>{d.label}</Token>)}
                <DateInput appearance="token" label="Choose date" value={date} onValueChange={setDate} />
              </TokenGroup>
              <TokenGroup options={TIMES} value={[time]} onValueChange={(v) => v[0] && setTime(v[0])} />
            </div>
            <div className="og-slothelp"><p className="og-text">Can't find a time that works for you? Send us a message and we'll find one that does</p><Button variant="primary" size="sm" label="Chat" /></div>
            <TextAreaInput label="Note for the booster" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
        <div className="og-stack og-sticky">
          <OrderSummary label="Subtotal" amount={store.total} action="Continue to payment" onAction={next} pinned={mobile} />
        </div>
      </div>
      {mobile && <PayBar amount={store.total} was={store.saved > 0 ? store.total + store.saved : undefined} action="Continue" onClick={next} />}
    </CheckoutFrame>
  );
}
