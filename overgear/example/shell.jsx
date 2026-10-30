// The frame of every page: header with search, categories, cart and account; footer; and the bottom bar on a phone.
import { useState, useRef, useEffect } from '../../src/react.js';
import { TextField } from '../../src/components/TextField.jsx';
import { Button, IconButton } from '../../src/components/Button.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { Dropdown } from '../../src/components/Dropdown.jsx';
import { Divider } from '../../src/components/Divider.jsx';
import { Modal } from '../../src/components/Modal.jsx';
import { Link } from '../../src/components/Link.jsx';
import { OtpInput } from '../../src/components/OtpInput.jsx';
import { BottomBar } from '../../src/components/MobileNavigation.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { useStore } from './store.jsx';
import { usePrefs } from './prefs.jsx';
import { CatalogColumns } from './catalog.jsx';
import { go, href } from './util.js';
import { GAMES } from './data.js';

// the logo of the real service, linked from its server (not copied)
const LOGO = 'https://overgear.com/images/main-page/overgear-logo.svg';
// the logo with the name, for the desktop header: the same, linked
const LOGO_FULL = 'https://overgear.com/images/overgear-logo-full.svg';

// brand marks of the three ways to sign in, drawn small and flat
const BRANDS = {
  Google: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2Z" /><path fill="currentColor" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z" /><path fill="currentColor" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6Z" /><path fill="currentColor" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.7 9.4 5.9 12 5.9Z" /></svg>,
  Discord: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M19.6 5.3A16.6 16.6 0 0 0 15.5 4l-.2.4a15 15 0 0 1 3.7 1.9 13.8 13.8 0 0 0-12.1 0A15 15 0 0 1 10.6 4.4L10.5 4a16.600 16.600 0 0 0-4.100 1.300C3.800 9.200 3.100 13 3.400 16.700a16.700 16.700 0 0 0 5 2.500l1.100-1.800a11 11 0 0 1-1.700-.8l.4-.3a11.900 11.900 0 0 0 10.200 0l.4.300c-.5.300-1.100.6-1.700.8l1.100 1.800a16.700 16.700 0 0 0 5-2.500c.4-4.300-.7-8.100-3-11.400ZM9.500 14.500c-1 0-1.800-.9-1.800-2s.8-2 1.800-2 1.800.9 1.800 2-.8 2-1.800 2Zm5 0c-1 0-1.800-.9-1.800-2s.8-2 1.800-2 1.800.9 1.800 2-.8 2-1.800 2Z" /></svg>,
  Facebook: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" /><path fill="var(--baseui-Background-Secondary)" d="M13.300 20v-6.500h2.200l.3-2.600h-2.500V9.300c0-.7.200-1.200 1.300-1.200h1.300V5.800c-.2 0-1-.1-1.900-.1-1.900 0-3.200 1.200-3.200 3.300v1.900H8.600v2.600h2.200V20h2.500Z" /></svg>,
};

/** The sign-in sheet: an email, then the code that was sent to it, or one of three services. */
export function LoginModal({ open, onClose }) {
  const store = useStore();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const bad = !/^\S+@\S+\.\S+$/.test(email.trim());
  const finish = (user) => { store.login(user); setStep('email'); setEmail(''); setTried(false); onClose(); };
  const next = () => {
    setTried(true);
    if (bad) { document.getElementById('og-login-email')?.focus(); return; }
    setStep('code');
  };
  const close = () => { setStep('email'); setTried(false); onClose(); };
  return (
    <Modal open={open} onOpenChange={(o) => !o && close()} title={step === 'email' ? 'Enter your email to get started' : 'Check your email'}>
      <div className="og-login">
        {step === 'email' ? (
          <>
            <form className="og-stack og-stack--lg" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
              <TextField id="og-login-email" type="email" label="Email" startIcon={<Icon name="Mail01" size={24} />} autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setTried(false); }} status={tried && bad ? 'error' : undefined} caption={tried && bad ? 'Enter an email address, for example name@example.com' : undefined} />
              <Button variant="primary" size="lg" textSize={16} width="100%" label="Continue" type="submit" />
            </form>
            <Divider label="Or" />
            <div className="og-login__social">
              {Object.entries(BRANDS).map(([name, mark]) => (
                <IconButton key={name} variant="secondary" size="lg" width="100%" icon={mark} label={`Continue with ${name}`} onClick={() => finish({ name: `${name} user`, email: `${name.toLowerCase()}@example.com` })} />
              ))}
            </div>
            <p className="og-login__legal">
              By signing up, you accept <Link href={href('/info/terms')} onClick={close}>Terms and conditions</Link> &amp; <Link href={href('/info/privacy')} onClick={close}>Privacy policy</Link>
            </p>
          </>
        ) : (
          <>
            <p className="og-login__legal">{`We sent a 6-digit code to ${email.trim()}. Any code works in this demo`}</p>
            <div className="og-login__code">
              <OtpInput label="Code" grouped captureTyping onComplete={() => new Promise((r) => setTimeout(r, 700)).then(() => finish({ name: email.split('@')[0], email: email.trim() }))} />
            </div>
            <div className="og-stack">
              <Button variant="secondary" size="lg" textSize={16} width="100%" label="Use another email" onClick={() => setStep('email')} />
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

function Account({ onLogin }) {
  const store = useStore();
  const { currency, language, open, sheets } = usePrefs();
  const [menu, setMenu] = useState(false);
  const timer = useRef(null);
  if (!store.user) return <Button variant="secondary" size="md" textSize={14} label="Log in" onClick={onLogin} />;
  // the profile menu opens on hover (and on a click) with the rows of the account list of the phone
  const hover = (on) => { clearTimeout(timer.current); timer.current = setTimeout(() => setMenu(on), on ? 0 : 160); };
  const choose = (v) => {
    if (v === 'logout') { store.logout(); go('/'); } else if (v === 'currency' || v === 'language') open(v); else if (v === 'support') go('/info/contact'); else go(`/account?tab=${v}`);
  };
  return (
    <>
      <Dropdown
        label="Profile"
        placement="bottom-end"
        selectable={false}
        open={menu}
        onOpenChange={setMenu}
        onMouseEnter={() => hover(true)}
        onMouseLeave={() => hover(false)}
        trigger={<IconButton variant="ghost" label="Profile" tooltip={false} icon={<Icon name="User01" size={24} />} />}
        value={null}
        options={[
          { value: 'orders', label: 'My orders', icon: <Icon name="ShoppingBag01" size={20} /> },
          { value: 'wishlist', label: 'Favorites', icon: <Icon name="Heart" size={20} /> },
          { value: 'settings', label: 'Settings', icon: <Icon name="Settings01" size={20} /> },
          { type: 'divider' },
          { value: 'currency', label: 'Currency', details: currency, icon: <Icon name="CoinsHand" size={20} /> },
          { value: 'language', label: 'Language', details: language, icon: <Icon name="Globe01" size={20} /> },
          { value: 'support', label: 'Support', icon: <Icon name="MessageChatCircle" size={20} /> },
          { type: 'divider' },
          { value: 'logout', label: 'Log out', icon: <Icon name="LogOut01" size={20} /> },
        ]}
        onValueChange={choose}
      />
      {sheets}
    </>
  );
}

/** The button of the catalog (desktop): it opens and closes the catalog, the classifier of the pages, as a panel under the header. */
function CatalogButton({ open, onToggle }) {
  return <Button variant="secondary" size="md" textSize={14} icon={<Icon name={open ? 'XClose' : 'Menu02'} size={20} />} label="Catalog" aria-expanded={open} aria-controls="og-catalog-modal" onClick={onToggle} />;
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
  const [catalog, setCatalog] = useState(false);
  // the panel closes when the page changes and on Escape
  useEffect(() => { setCatalog(false); }, [route.path, route.query.s, route.query.c]);
  useEffect(() => {
    if (!catalog) return undefined;
    const key = (e) => e.key === 'Escape' && setCatalog(false);
    document.addEventListener('keydown', key);
    // the page behind the panel does not scroll
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = was; };
  }, [catalog]);
  return (
    <header className="og-header">
      <div className="og-wrap">
        <div className="og-top">
          <a className="og-brand" href={href('/')} aria-label="Overgear">
            <img className="og-brand__full" src={LOGO_FULL} alt="" width="145" height="32" />
          </a>
          <div className="og-find">
            <CatalogButton open={catalog} onToggle={() => setCatalog((o) => !o)} />
            <Search query={route.query.q} />
          </div>
          <div className="og-actions">
            {store.user && <IconButton variant="ghost" label="My orders" icon={<Icon name="ShoppingBag01" size={24} />} onClick={() => go('/account?tab=orders')} />}
            <span title="Favorites"><IconButton variant="ghost" label="Favorites" icon={<Icon name="Heart" size={24} />} onClick={() => go('/account?tab=wishlist')} /></span>
            <span style={{ position: 'relative', display: 'inline-flex' }}>
              <IconButton variant="ghost" label={`Cart, ${store.count} items`} icon={<Icon name="ShoppingCart01" size={24} />} onClick={() => go('/cart')} />
              {store.count > 0 && <span style={{ position: 'absolute', top: 2, right: 2, pointerEvents: 'none' }}><Badge type="counter" variant="info" size="sm" label={store.count} /></span>}
            </span>
            <Account onLogin={onLogin} />
          </div>
        </div>
      </div>
      {catalog && (
        <>
          <div id="og-catalog-modal" className="og-catalog-modal" role="dialog" aria-label="Catalog">
            <div className="og-wrap"><CatalogColumns onChoose={() => setCatalog(false)} /></div>
          </div>
        </>
      )}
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
            <span className="og-brand__mark" aria-hidden="true"><img src={LOGO} alt="" width="24" height="26" /></span>
          </a>
          <Search query={route.query.q} />
          {!store.user && <div className="og-actions"><Account onLogin={onLogin} /></div>}
        </div>
      </div>
    </header>
  );
}

export function MobileBar({ route }) {
  const store = useStore();
  const first = route.parts[0] || 'home';
  const value = first === 'account' ? (route.query.tab === 'wishlist' ? 'favorites' : 'account') : ['home', 'cart'].includes(first) ? first : ['catalog', 'games', 'offer'].includes(first) ? 'catalog' : 'home';
  const path = { home: '/', catalog: '/catalog', favorites: '/account?tab=wishlist', cart: '/cart', account: '/account' };
  return (
    <div className="og-bottom">
      <BottomBar
        label="Main"
        floating
        glass
        value={value}
        onValueChange={(v) => go(path[v])}
        items={[
          { value: 'home', label: 'Home', icon: <Icon name="Home01" size={24} />, activeIcon: <Icon name="Home01" size={24} filled /> },
          { value: 'catalog', label: 'Catalog', icon: <Icon name="Menu02" size={24} />, activeIcon: <Icon name="Menu02" size={24} filled /> },
          { value: 'favorites', label: 'Favorites', icon: <Icon name="Heart" size={24} />, activeIcon: <Icon name="Heart" size={24} filled />, badge: store.wishlist.length || undefined },
          { value: 'cart', label: 'Cart', icon: <Icon name="ShoppingCart01" size={24} />, activeIcon: <Icon name="ShoppingCart01" size={24} filled />, badge: store.count || undefined },
          { value: 'account', label: 'Account', icon: <Icon name="User01" size={24} />, activeIcon: <Icon name="User01" size={24} filled /> },
        ]}
      />
    </div>
  );
}

const PAY_LOGOS = [['mastercard', 'Mastercard'], ['visa', 'Visa'], ['paypal', 'PayPal'], ['apple-pay', 'Apple Pay'], ['google-pay', 'Google Pay'], ['jcb', 'JCB'], ['stripe', 'Stripe'], ['sepa', 'SEPA'], ['securecode', 'Mastercard SecureCode'], ['verified-by-visa', 'Verified by Visa'], ['pci-dss', 'PCI DSS']];
const LEGAL_NOTE = "Overgear is not endorsed by, directly affiliated with, maintained, or sponsored by Blizzard Entertainment, Bungie, Electronic Arts, Grinding Gear Games, Activision Publishing, Square Enix Co., Valve, Battlestate Games, Wargaming.net Limited, Amazon Technologies, Jagex Limited, Riot Games, Smilegate RPG, Digital Extremes. The views and opinions expressed by Overgear do not reflect those of anyone officially associated with producing or managing their game franchises. Copyrighted art submitted to or through Overgear remains the intellectual property of the respective copyright holder. Overgear does not engage in the sale of in-game items. Instead, our service focuses on enhancing players' in-game skills and occasionally gifting in-game items to users";
const OTHER_GAMES = ['Apex Legends', 'New World', 'EFT', 'Destiny 2', 'PoE', 'Fellowship', 'Lost Ark', 'Valorant', 'Diablo Immortal', 'EA Sports FC 27', 'Call of Duty', 'Diablo 4', 'World of Tanks', 'Counter-Strike 2', 'WoW Classic Hardcore', 'WoW Classic Era', 'Season of Discovery', 'The Finals', 'League of Legends', 'Last Epoch', 'Helldivers 2', 'Dota 2', 'Rainbow 6 Siege', 'The First Descendant', 'Albion Online', 'Overwatch', 'Genshin Impact', 'Arena Breakout Infinite', 'Old School Runescape', 'Warhammer 40k Space Marine 2', 'WoW Classic Fresh', 'Path of Exile 2', 'Marvel Rivals', 'Deadlock', 'Delta Force', 'Where Winds Meet', 'Guild Wars 2', 'Final Fantasy XIV', 'Diablo 2 Resurrected', 'Diablo 3', 'The Elder Scrolls Online', 'Monster Hunter Wilds', 'The Division 2', 'Dune Awakening', 'Sea of Thieves', 'Elden Ring Nightreign', 'Destiny Rising', 'Battlefield 6', 'ARC Raiders', 'Active Matter', 'Marathon', 'Arknights: Endfield', 'NBA 2K', 'WoW Forever', 'WARDOGS', 'Fortnite', 'Gears of War: E-Day', 'Torchlight: Infinite', 'Warframe'];

const PAY_MAIN = PAY_LOGOS.slice(0, 8);
const PAY_BADGES = PAY_LOGOS.slice(8);
const SOCIAL = [['facebook', 'Facebook', 'https://www.facebook.com/overgearcom'], ['instagram', 'Instagram', 'https://www.instagram.com/overgearcom/'], ['tiktok', 'TikTok', 'https://www.tiktok.com/@overgearcom'], ['youtube', 'YouTube', 'https://www.youtube.com/@Overgear_com'], ['x', 'X (Twitter)', 'https://x.com/overgear_com']];

export function PaymentLogos({ items = PAY_LOGOS, label = 'Payment methods' }) {
  return (
    <ul className="og-pay" aria-label={label}>
      {items.map(([file, name]) => <li key={file}><img src={`./assets/payments/${file}.svg`} alt={name} loading="lazy" /></li>)}
    </ul>
  );
}

export function Footer() {
  const col = (title, links) => (
    <div className="og-stack og-stack--related">
      <h2 className="og-caps">{title}</h2>
      <ul className="og-links">{links.map(([l, to]) => <li key={l}><a href={href(to)}>{l}</a></li>)}</ul>
    </div>
  );
  return (
    <footer className="og-footer">
      <div className="og-wrap og-stack og-stack--lg">
        <PaymentLogos items={PAY_MAIN} />
        <Divider />
        <div className="og-row og-row--between">
          <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
            <filter id="og-tint" colorInterpolationFilters="sRGB"><feFlood style={{ floodColor: 'var(--baseui-Text-and-Icon-Secondary)' }} /><feComposite in2="SourceAlpha" operator="in" /></filter>
          </svg>
          <img className="og-footer__logo" src={LOGO_FULL} alt="Overgear" />
          <ul className="og-social" aria-label="Social networks">
            {SOCIAL.map(([n, label, url]) => <li key={n}><a href={url} target="_blank" rel="noreferrer" aria-label={label}><span style={{ '--icon': `url(./assets/social/${n}.svg)` }} /></a></li>)}
          </ul>
        </div>
        <div className="og-footer__cols">
          {col('Overgear', [['About us', '/info/about'], ['Work with us', '/info/careers'], ['Guides', '/info/guides'], ['Contact us', '/info/contact'], ['Get help', '/info/help'], ['Guarantees', '/info/guarantees']])}
          {col('Legal', [['Terms and conditions', '/info/terms'], ['Privacy policy', '/info/privacy'], ['Refund policy', '/info/refund'], ['Cookies policy', '/info/cookies'], ['Consent Preferences', '/info/consent'], ['Credential on File Agreement', '/info/credential']])}
          {col('World of Warcraft', [['WoW Boosting', '/games/wow'], ['WoW Gold', '/games/wow/gold'], ['Mythic+ Dungeon boost', '/games/wow?s=mythic'], ['WoW Raid Boost', '/games/wow?s=raids'], ['PvP Boosting', '/games/wow?s=pvp'], ['WoW Power Leveling', '/games/wow']])}
          {col('WoW Mists of Pandaria', [['Mists of Pandaria Boosting', '/games/wow'], ['Mists of Pandaria Gold', '/games/wow/gold'], ['Mists of Pandaria Power Leveling', '/games/wow'], ['Mists of Pandaria Raids', '/games/wow?s=raids'], ['Mists of Pandaria PvP Boosting', '/games/wow?s=pvp']])}
        </div>
        <div className="og-stack og-stack--related">
          <h2 className="og-caps">Other games</h2>
          <ul className="og-links og-footer__games">{OTHER_GAMES.map((n) => <li key={n}><a href={href('/search?q=' + encodeURIComponent(n))}>{n}</a></li>)}</ul>
        </div>
        <p className="og-fine">{LEGAL_NOTE}</p>
        <div className="og-row og-row--between og-footer__bottom">
          <p className="og-fine og-fine--dim">© Overgear 2018-2026. All rights reserved. Diagorou 4, Kermia Building, 3rd floor, Nicosia, Cyprus. Reg. number: HE395043</p>
          <PaymentLogos items={PAY_BADGES} label="Security badges" />
        </div>
      </div>
    </footer>
  );
}
