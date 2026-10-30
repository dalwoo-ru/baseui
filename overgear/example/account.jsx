import { useState } from '../../src/react.js';
import { Breadcrumbs } from '../../src/components/Breadcrumbs.jsx';
import { Button } from '../../src/components/Button.jsx';
import { Card } from '../../src/components/Card.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { Tabs, TabList, Tab, TabPanel } from '../../src/components/Tabs.jsx';
import { Table, proportional } from '../../src/components/Table.jsx';
import { TextField } from '../../src/components/TextField.jsx';
import { Switch } from '../../src/components/Switch.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Collapsible } from '../../src/components/Collapsible.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { ChoiceSheet } from '../../src/components/ChoiceSheet.jsx';
import { go } from './util.js';
import { money, OFFERS, offerOf } from './data.js';
import { Page, PageHead, OfferCard } from './ui.jsx';
import { useStore } from './store.jsx';

const STATUS = { Paid: 'info', Completed: 'success', 'In progress': 'warning' };
const dateOf = (t) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const CURRENCIES = ['USD', 'EUR', 'GBP', 'PLN', 'UAH'].map((v) => ({ value: v, label: v }));
const LANGUAGES = ['English', 'Deutsch', 'Español', 'Français', 'Polski', 'Українська'].map((v) => ({ value: v, label: v }));
const kept = (key, fallback) => { try { return localStorage.getItem(`baseui-overgear-${key}`) || fallback; } catch { return fallback; } };
const keep = (key, v) => { try { localStorage.setItem(`baseui-overgear-${key}`, v); } catch { /* storage unavailable */ } };

/** The value on the right of a row and the chevron after it. */
const Value = ({ children }) => <span className="og-row og-row--nowrap">{children}<Icon name="ChevronRight" size={20} /></span>;

/** What a visitor can set before logging in: the currency, the language, and the way to the support. */
function Preferences() {
  const [currency, setCurrency] = useState(() => kept('currency', 'USD'));
  const [language, setLanguage] = useState(() => kept('language', 'English'));
  const [sheet, setSheet] = useState(null);
  const pick = (kind, set) => (v) => { set(v); keep(kind, v); setSheet(null); };
  return (
    <>
      <List aria-label="Preferences">
        <ListItem icon={<Icon name="CoinsHand" size={24} />} onClick={() => setSheet('currency')} details={<Value>{currency}</Value>}>Currency</ListItem>
        <ListItem icon={<Icon name="Globe01" size={24} />} onClick={() => setSheet('language')} details={<Value>{language}</Value>}>Language</ListItem>
        <ListItem icon={<Icon name="MessageChatCircle" size={24} />} onClick={() => go('/info/contact')} details={<Value />}>Support</ListItem>
      </List>
      <ChoiceSheet open={sheet === 'currency'} title="Currency" options={CURRENCIES} value={currency} commitOnSelect action="close" onCommit={pick('currency', setCurrency)} onOpenChange={(o) => !o && setSheet(null)} />
      <ChoiceSheet open={sheet === 'language'} title="Language" options={LANGUAGES} value={language} commitOnSelect action="close" onCommit={pick('language', setLanguage)} onOpenChange={(o) => !o && setSheet(null)} />
    </>
  );
}

/** The account: orders, the wishlist and the settings. */
export function Account({ tab = 'orders', onLogin }) {
  const store = useStore();
  const [name, setName] = useState(store.user?.name || '');
  const [mail, setMail] = useState(true);
  if (!store.user) {
    return (
      <Page>
        <div className="og-stack og-stack--lg">
          <h1 className="og-title">Account</h1>
          <Button variant="primary" size="lg" width="100%" label="Log in" onClick={onLogin} />
          <Preferences />
        </div>
      </Page>
    );
  }
  const wished = store.wishlist.map(offerOf).filter(Boolean);
  return (
    <Page>
      <PageHead crumbs={[{ label: 'Home', href: '#/' }, { label: 'Account' }]} title={`Hello, ${store.user.name}`} />
      <Preferences />
      <Tabs value={tab} onValueChange={(v) => go(`/account?tab=${v}`)}>
        <TabList label="Account"><Tab value="orders" counter={store.orders.length}>Orders</Tab><Tab value="wishlist" counter={wished.length}>Wishlist</Tab><Tab value="settings">Settings</Tab></TabList>
        <TabPanel value="orders">
          <div className="og-table-wrap">
            <Table data={store.orders} rowKey="id" caption="Orders" columns={[
              { key: 'id', header: 'Order', width: proportional(1, { minWidth: 110 }) },
              { key: 'date', header: 'Date', width: proportional(1, { minWidth: 110 }), renderCell: (o) => dateOf(o.date) },
              { key: 'items', header: 'Items', width: proportional(3, { minWidth: 180 }), renderCell: (o) => o.items.map((i) => i.title).join(', ') },
              { key: 'status', header: 'Status', width: proportional(1, { minWidth: 100 }), renderCell: (o) => <Badge variant={STATUS[o.status] || 'secondary'} label={o.status} /> },
              { key: 'total', header: 'Total', width: proportional(1, { minWidth: 90 }), renderCell: (o) => money(o.total) },
            ]} />
          </div>
        </TabPanel>
        <TabPanel value="wishlist">
          {wished.length ? <div className="og-grid og-grid--cards">{wished.map((o) => <OfferCard key={o.id} offer={o} />)}</div> : <Status status="neutral" title="Your wishlist is empty" description="Tap the heart on an offer to keep it here" actionLabel="Browse games" onAction={() => go('/games')} />}
        </TabPanel>
        <TabPanel value="settings">
          <Card variant="surface" padding={5}>
            <div className="og-stack" style={{ maxWidth: 480 }}>
              <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} />
              <TextField label="Email" value={store.user.email} disabled />
              <Switch label="Email me about my orders" checked={mail} onCheckedChange={setMail} />
              <div className="og-row"><Button variant="primary" label="Save" onClick={() => store.login({ ...store.user, name })} /><Button variant="secondary" label="Log out" onClick={() => { store.logout(); go('/'); }} /></div>
            </div>
          </Card>
        </TabPanel>
      </Tabs>
    </Page>
  );
}
