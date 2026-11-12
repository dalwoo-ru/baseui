import { createRoot } from 'react-dom/client';
import { useEffect } from '../../../src/react.js';
import { ToastProvider } from '../../../src/components/Toast.jsx';
import { StoreProvider, useStore } from './store.jsx';
import { useRoute } from './util.js';
import { Header, useShellEffects } from './shell.jsx';
import { Overview } from './overview.jsx';
import { OverlayProvider, Overlays, useOverlays } from './overlays.jsx';
import { Requests } from './requests.jsx';
import { Planning } from './planning.jsx';
import { Login } from './login.jsx';
import { Activity } from './activity.jsx';

const WIDTH = 1280;
/** The site is 1280px wide and only gets smaller: a narrower window shows it in the same layout, scaled down (there is no phone layout). */
function useScale() {
  useEffect(() => {
    const fit = () => {
      const k = Math.min(1, window.innerWidth / WIDTH);
      document.documentElement.style.zoom = String(k);
      document.documentElement.style.setProperty('--vd-zoom', String(k));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
}

function App() {
  useScale();
  const overlays = useOverlays();
  const store = useStore();
  const { path, parts } = useRoute();
  useShellEffects(path);
  // the first tab is the home of the product
  useEffect(() => { if (!location.hash || location.hash === '#') location.replace('#/requests'); }, []);
  const [first, second] = parts;
  // an address of a card (#/h/id) opens it over the page and goes back to the list; the card has no address of its own
  useEffect(() => { if (first === 'h' && second) { overlays.open('hyp', second); history.replaceState(null, '', '#/'); } }, [first, second]);
  if (!store.user) return <div className="vd"><Login /></div>;
  return (
    <div className="vd">
      <Header path={path} />
      <main>
        {first === 'requests' ? <Requests /> : first === 'activity' ? <Activity /> : first === 'planning' ? <Planning /> : <Overview />}
      </main>
      <Overlays />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<ToastProvider><StoreProvider><OverlayProvider><App /></OverlayProvider></StoreProvider></ToastProvider>);
