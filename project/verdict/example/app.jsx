import { createRoot } from 'react-dom/client';
import { ToastProvider } from '../../../src/components/Toast.jsx';
import { StoreProvider } from './store.jsx';
import { useRoute } from './util.js';
import { Header, useShellEffects } from './shell.jsx';
import { Overview } from './overview.jsx';
import { HypothesisDrawer } from './hypothesis.jsx';
import { Decide } from './decide.jsx';
import { Log } from './log.jsx';
import { Requests } from './requests.jsx';

function App() {
  const { path, parts } = useRoute();
  useShellEffects(path);
  const [first, second] = parts;
  return (
    <div className="vd">
      <Header path={path} />
      <main className="vd-main">
        {first === 'decide' ? <Decide /> : first === 'log' ? <Log openId={second} /> : first === 'requests' ? <Requests openId={second} /> : <Overview />}
      </main>
      {first === 'h' && <HypothesisDrawer key={second} id={second} />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<ToastProvider><StoreProvider><App /></StoreProvider></ToastProvider>);
