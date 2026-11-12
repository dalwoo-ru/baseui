import { createRoot } from 'react-dom/client';
import { useEffect } from '../../../src/react.js';
import { ToastProvider } from '../../../src/components/Toast.jsx';
import { StoreProvider, useStore } from './store.jsx';
import { useRoute } from './util.js';
import { Header, useShellEffects } from './shell.jsx';
import { Overview } from './overview.jsx';
import { HypothesisDrawer } from './hypothesis.jsx';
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
  const store = useStore();
  const { path, parts } = useRoute();
  useShellEffects(path);
  // the first tab is the home of the product
  useEffect(() => { if (!location.hash || location.hash === '#') location.replace('#/requests'); }, []);
  const [first, second] = parts;
  if (!store.user) return <div className="vd"><Login /></div>;
  return (
    <div className="vd">
      <Header path={path} />
      <main>
        {first === 'requests' ? <Requests /> : first === 'activity' ? <Activity /> : first === 'planning' ? <Planning /> : <Overview />}
      </main>
      {first === 'h' && <HypothesisDrawer key={second} id={second} />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<ToastProvider><StoreProvider><App /></StoreProvider></ToastProvider>);
