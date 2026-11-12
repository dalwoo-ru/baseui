import { createRoot } from 'react-dom/client';
import { useEffect } from '../../../src/react.js';
import { ToastProvider } from '../../../src/components/Toast.jsx';
import { StoreProvider, useStore } from './store.jsx';
import { useRoute } from './util.js';
import { Header, useShellEffects } from './shell.jsx';
import { Overview } from './overview.jsx';
import { Planning } from './plan.jsx';
import { HypothesisDrawer } from './hypothesis.jsx';
import { Decide } from './decide.jsx';
import { Decisions } from './decisions.jsx';
import { Requests } from './requests.jsx';
import { Login } from './login.jsx';
import { Activity } from './activity.jsx';

function App() {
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
        {first === 'decide' ? <Decide /> : first === 'decisions' ? <Decisions openId={second} /> : first === 'requests' ? <Requests /> : first === 'activity' ? <Activity /> : first === 'plan' ? <Planning /> : <Overview />}
      </main>
      {first === 'h' && <HypothesisDrawer key={second} id={second} />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<ToastProvider><StoreProvider><App /></StoreProvider></ToastProvider>);
