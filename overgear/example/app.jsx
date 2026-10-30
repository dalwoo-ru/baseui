import { createRoot } from 'react-dom/client';
import { cx, useState, useEffect } from '../../src/react.js';
import { ToastProvider } from '../../src/components/Toast.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Page } from './ui.jsx';
import { startTheme } from '../../site/theme.js';
import { StoreProvider } from './store.jsx';
import { useRoute, useMedia, go } from './util.js';
import { Header, MobileHeader, MobileBar, Footer, LoginModal } from './shell.jsx';
import { Home } from './home.jsx';
import { Offers, Game, Gold, SearchResults } from './games.jsx';
import { Catalog, CatalogDesktop, CatalogGame, CatalogBar } from './catalog.jsx';
import { Offer } from './offer.jsx';
import { Cart, Checkout, OrderDone } from './cart.jsx';
import { Account } from './account.jsx';
import { Info } from './info.jsx';

// Overgear has no floating bars and no glass but the bottom bar, which asks for both itself
startTheme('baseui-overgear-theme', { floating: false, glass: false });

function Body({ route, onLogin, mobile }) {
  const [first, second, third] = route.parts;
  if (!first) return <Home />;
  // the catalog is a classifier of the pages; the listings (games) are the shop with the products
  if (first === 'catalog') return !mobile ? <CatalogDesktop slug={second} /> : second ? <CatalogGame slug={second} /> : <Catalog category={route.query.c || 'All games'} />;
  if (first === 'games') {
    if (!second) return <Offers category={route.query.c || 'All games'} />;
    if (third === 'gold') return <Gold />;
    return <Game slug={second} service={route.query.s || 'hot'} />;
  }
  if (first === 'search') return <SearchResults q={route.query.q} />;
  if (first === 'offer') return <Offer id={second} />;
  if (first === 'cart') return <Cart />;
  if (first === 'checkout') return <Checkout />;
  if (first === 'order') return <OrderDone id={second} />;
  if (first === 'account') return <Account tab={route.query.tab} onLogin={onLogin} />;
  if (first === 'info') return <Info id={second} />;
  return <Page404 />;
}
const Page404 = () => <Page><Status status="neutral" title="Page not found" actionLabel="Home" onAction={() => go('/')} /></Page>;

function Shell() {
  const route = useRoute();
  const mobile = useMedia('(max-width: 767px)');
  const [login, setLogin] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [route.path]);
  // on a phone the tabs of the bottom bar (Catalog, Favorites, Cart, Account) are screens of their own: no header and no footer
  const step2 = mobile && route.parts[0] === 'catalog' && !!route.parts[1];
  const tab = mobile && (route.parts[0] === 'catalog' || ['cart', 'account'].includes(route.parts[0]));
  return (
    <div className={cx('og', mobile && 'og--mobile', tab && 'og--tab')}>
      {/* the logo of the real service is a gradient: these filters flatten it to one color (white or black), alpha cut at a threshold */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <filter id="og-mono-white" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" /><feComponentTransfer><feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1" /></feComponentTransfer></filter>
        <filter id="og-mono-black" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /><feComponentTransfer><feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1" /></feComponentTransfer></filter>
      </svg>
      {step2 ? <CatalogBar slug={route.parts[1]} /> : tab ? null : mobile ? <MobileHeader route={route} onLogin={() => setLogin(true)} /> : <Header route={route} onLogin={() => setLogin(true)} />}
      <main className="og-wrap" key={route.path + (route.query.c || '') + (route.query.s || '')}>
        <Body route={route} onLogin={() => setLogin(true)} mobile={mobile} />
      </main>
      {!tab && <Footer />}
      {mobile && <MobileBar route={route} />}
      <LoginModal open={login} onClose={() => setLogin(false)} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <ToastProvider placement="top-center">
    <StoreProvider>
      <Shell />
    </StoreProvider>
  </ToastProvider>,
);
