// The frame of every page: header with search, categories, cart and account; footer; and the bottom bar on a phone.
import { useState } from '../../src/react.js';
import { TextField } from '../../src/components/TextField.jsx';
import { Button, IconButton } from '../../src/components/Button.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { Tabs, TabList, Tab } from '../../src/components/Tabs.jsx';
import { Dropdown } from '../../src/components/Dropdown.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { Divider } from '../../src/components/Divider.jsx';
import { Modal } from '../../src/components/Modal.jsx';
import { BottomBar } from '../../src/components/MobileNavigation.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { useStore } from './store.jsx';
import { go, href } from './util.js';
import { CATEGORIES, GAMES, PAYMENTS } from './data.js';

export function LoginModal({ open, onClose }) {
  const store = useStore();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [tried, setTried] = useState(false);
  const bad = !email.includes('@');
  const submit = () => {
    setTried(true);
    if (bad) { document.getElementById('og-login-email')?.focus(); return; }
    store.login({ name: name || email.split('@')[0] || 'Guest', email });
    setTried(false);
    onClose();
  };
  return (
    <Modal open={open} onOpenChange={(o) => !o && onClose()} title="Log in" subtitle="No password in this demo: any email works"
      primaryAction={<Button variant="primary" label="Log in" onClick={submit} />}
      secondaryAction={<Button variant="secondary" label="Cancel" onClick={onClose} />}>
      <div className="og-stack">
        <TextField id="og-login-email" label="Email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setTried(false); }} status={tried && bad ? 'error' : undefined} caption={tried && bad ? 'Enter an email address, for example name@example.com' : undefined} />
        <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
    </Modal>
  );
}

function Account({ onLogin }) {
  const store = useStore();
  if (!store.user) return <Button variant="secondary" size="md" textSize={14} label="Log in" onClick={onLogin} />;
  return (
    <Dropdown
      label="Account"
      placement="bottom-end"
      trigger={<IconButton variant="ghost" label="Account" icon={<Avatar alt={store.user.name} size="sm" />} />}
      value={null}
      options={[
        { value: 'orders', label: 'My orders', icon: <Icon name="Package" size={20} /> },
        { value: 'wishlist', label: 'Wishlist', icon: <Icon name="Heart" size={20} /> },
        { value: 'settings', label: 'Settings', icon: <Icon name="Settings01" size={20} /> },
        { type: 'divider' },
        { value: 'logout', label: 'Log out', icon: <Icon name="LogOut01" size={20} /> },
      ]}
      onValueChange={(v) => (v === 'logout' ? (store.logout(), go('/')) : go(`/account?tab=${v}`))}
    />
  );
}

export function Search({ query }) {
  const [q, setQ] = useState(query || '');
  return (
    <form className="og-search" role="search" onSubmit={(e) => { e.preventDefault(); go(`/search?q=${encodeURIComponent(q)}`); }}>
      <TextField type="search" size="sm" label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
    </form>
  );
}

export function Header({ route, onLogin }) {
  const store = useStore();
  const cat = route.parts[0] === 'games' ? (route.parts[1] ? 'World of Warcraft' : route.query.c || 'All games') : null;
  return (
    <header className="og-header">
      <div className="og-wrap">
        <div className="og-top">
          <a className="og-brand" href={href('/')}>
            <span className="og-brand__mark" aria-hidden="true"><Icon name="Zap" size={20} /></span>
            Overgear
          </a>
          <Search query={route.query.q} />
          <div className="og-actions">
            <span title="Wishlist"><IconButton variant="ghost" label="Wishlist" icon={<Icon name="Heart" size={24} />} onClick={() => go('/account?tab=wishlist')} /></span>
            <span style={{ position: 'relative', display: 'inline-flex' }}>
              <IconButton variant="ghost" label={`Cart, ${store.count} items`} icon={<Icon name="ShoppingCart01" size={24} />} onClick={() => go('/cart')} />
              {store.count > 0 && <span style={{ position: 'absolute', top: 2, right: 2, pointerEvents: 'none' }}><Badge type="counter" variant="info" size="sm" label={store.count} /></span>}
            </span>
            <Account onLogin={onLogin} />
          </div>
        </div>
        <div className="og-cats">
          <Tabs value={cat || ''} onValueChange={(v) => go(v === 'World of Warcraft' ? '/games/wow' : `/games?c=${encodeURIComponent(v)}`)}>
            <TabList label="Categories" size="sm">
              {CATEGORIES.map((c) => <Tab key={c} value={c}>{c}</Tab>)}
            </TabList>
          </Tabs>
        </div>
      </div>
    </header>
  );
}

export function MobileHeader({ route, onLogin }) {
  const store = useStore();
  return (
    <header className="og-header">
      <div className="og-wrap">
        <div className="og-top">
          <a className="og-brand" href={href('/')}>
            <span className="og-brand__mark" aria-hidden="true"><Icon name="Zap" size={20} /></span>
          </a>
          <Search query={route.query.q} />
          <div className="og-actions"><Account onLogin={onLogin} /></div>
        </div>
      </div>
    </header>
  );
}

export function MobileBar({ route }) {
  const store = useStore();
  const first = route.parts[0] || 'home';
  const value = ['home', 'games', 'cart', 'account'].includes(first) ? first : first === 'offer' ? 'games' : 'home';
  const path = { home: '/', games: '/games', cart: '/cart', account: '/account' };
  return (
    <div className="og-bottom">
      <BottomBar
        label="Main"
        value={value}
        onValueChange={(v) => go(path[v])}
        items={[
          { value: 'home', label: 'Home', icon: <Icon name="Home01" size={24} />, activeIcon: <Icon name="Home01" size={24} filled /> },
          { value: 'games', label: 'Games', icon: <Icon name="Dice1" size={24} />, activeIcon: <Icon name="Dice1" size={24} filled /> },
          { value: 'cart', label: 'Cart', icon: <Icon name="ShoppingCart01" size={24} />, activeIcon: <Icon name="ShoppingCart01" size={24} filled />, badge: store.count || undefined },
          { value: 'account', label: 'Account', icon: <Icon name="User01" size={24} />, activeIcon: <Icon name="User01" size={24} filled /> },
        ]}
      />
    </div>
  );
}

export function Footer() {
  const col = (title, links) => (
    <div className="og-stack">
      <h2 className="og-h3">{title}</h2>
      <ul className="og-links">{links.map(([l, to]) => <li key={l}><a href={href(to)}>{l}</a></li>)}</ul>
    </div>
  );
  return (
    <footer className="og-footer">
      <div className="og-wrap og-stack og-stack--lg">
        <div className="og-footer__cols">
          {col('Overgear', [['About us', '/info/about'], ['Guarantees', '/info/guarantees'], ['Get help', '/info/help'], ['Contact us', '/info/contact']])}
          {col('Legal', [['Terms', '/info/terms'], ['Privacy', '/info/privacy'], ['Refund', '/info/refund'], ['Cookies', '/info/cookies']])}
          {col('World of Warcraft', [['WoW Boosting', '/games/wow'], ['WoW Gold', '/games/wow/gold'], ['Mythic+ Dungeons', '/games/wow?s=mythic'], ['Raids', '/games/wow?s=raids'], ['PvP', '/games/wow?s=pvp']])}
          {col('Other games', GAMES.slice(1, 7).map((g) => [g.name, `/games/${g.slug}`]))}
        </div>
        <Divider />
        <div className="og-row og-row--between">
          <p className="og-meta">{PAYMENTS.join(' · ')}</p>
          <p className="og-meta">A baseui example with mock data, not the real service</p>
        </div>
      </div>
    </footer>
  );
}
