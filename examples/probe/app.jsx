import { createRoot } from 'react-dom/client';
import { cx, useState, useEffect } from '../../src/react.js';
import { ToastProvider } from '../../src/components/Toast.jsx';
import { Navbar, BottomBar } from '../../src/components/MobileNavigation.jsx';
import { Button } from '../../src/components/Button.jsx';
import { Dropdown } from '../../src/components/Dropdown.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { Link } from '../../src/components/Link.jsx';
import { Divider } from '../../src/components/Divider.jsx';
import { Modal } from '../../src/base.jsx';
import { startTheme } from '../../site/theme.js';
import { I, S } from './icons.js';
import { StoreProvider, useStore } from './store.jsx';
import { useRoute, useMedia, go } from './util.js';
import { ME } from './data.jsx';
import { Dashboard, DashboardSkeleton, SCENARIOS } from './dashboard.jsx';
import { Templates } from './templates.jsx';
import { Builder } from './builder.jsx';
import { Results } from './results.jsx';
import { StudyHeader, ShareModal } from './builder.jsx';
import { People } from './people.jsx';
import { Settings } from './settings.jsx';
import { Runner } from './runner.jsx';

startTheme();

const NAV = [
  { value: 'studies', path: '/', label: 'Studies', icon: <I.Folder />, activeIcon: <S.Folder /> },
  { value: 'templates', path: '/templates', label: 'Templates', icon: <I.LayoutAlt01 />, activeIcon: <S.LayoutAlt01 /> },
  { value: 'people', path: '/people', label: 'Panel', icon: <I.Users01 />, activeIcon: <S.Users01 /> },
  { value: 'settings', path: '/settings', label: 'Settings', icon: <I.Settings02 />, activeIcon: <S.Settings02 /> },
];
const sectionOf = (parts) => (!parts.length || parts[0] === 'study' ? 'studies' : parts[0]);

/** The demo scenarios: every one is a different path through the product. */
function ScenariosMenu({ trigger, placement }) {
  const store = useStore();
  return (
    <Dropdown
      size="md"
      label="Demo scenarios"
      placement={placement}
      trigger={trigger}
      value={null}
      options={[
        { type: 'group', label: 'Demo scenarios' },
        ...SCENARIOS.map((s) => ({ value: s.id, label: s.title, icon: <s.icon /> })),
        { type: 'divider' },
        { value: 'reset', label: 'Reset the demo', icon: <I.ClockRewind /> },
      ]}
      onValueChange={(v) => {
        if (v === 'reset') {
          store.reset();
          go('/');
        } else SCENARIOS.find((s) => s.id === v).run(store);
      }}
    />
  );
}
function ScenariosModal({ open, onClose }) {
  const store = useStore();
  return (
    <Modal open={open} onOpenChange={(o) => !o && onClose()} title="Demo scenarios" subtitle="Jump straight into a path through the product">
      <List aria-label="Demo scenarios">
        {SCENARIOS.map((s) => (
          <ListItem
            key={s.id}
            icon={<s.icon />}
            subtitle={s.desc}
            onClick={() => {
              onClose();
              s.run(store);
            }}
          >
            {s.title}
          </ListItem>
        ))}
      </List>
    </Modal>
  );
}

function Body({ route }) {
  const store = useStore();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);
  const [first, second, third] = route.parts;
  if (!first) return loading ? <DashboardSkeleton /> : <Dashboard />;
  if (first === 'templates') return <Templates />;
  if (first === 'people') return <People recruitFor={route.query.recruit} />;
  if (first === 'settings') return <Settings />;
  if (first === 'study') {
    const study = store.study(second);
    if (!study)
      return <Status status="neutral" title="Study not found" description="It may have been deleted." actionLabel="Back to studies" onAction={() => go('/')} />;
    return third === 'results' ? <ResultsPage study={study} /> : <Builder study={study} />;
  }
  return <Status status="neutral" title="Page not found" actionLabel="Back to studies" onAction={() => go('/')} />;
}
function ResultsPage({ study }) {
  const [share, setShare] = useState(false);
  return (
    <div className="pb-stack pb-stack--lg">
      <StudyHeader study={study} tab="results" onShare={() => setShare(true)} />
      <Results study={study} />
      <ShareModal study={study} open={share} onClose={() => setShare(false)} />
    </div>
  );
}

function Shell({ route }) {
  const store = useStore();
  const isMobile = useMedia('(max-width: 767px)');
  const [scenarios, setScenarios] = useState(false);
  const section = sectionOf(route.parts);
  const study = route.parts[0] === 'study' ? store.study(route.parts[1]) : null;
  const title = study ? study.name : NAV.find((n) => n.value === section).label;
  const live = store.studies.filter((s) => s.status === 'live').length;

  if (isMobile) {
    return (
      <div className="pb pb--mobile">
        <div className="pb-pane">
          <div className="pb-pane__top">
            <Navbar
              title={title}
              showBack={!!study}
              onBack={() => go('/')}
              backLabel="Studies"
              actions={[{ icon: <I.Zap size={24} />, label: 'Demo scenarios', onClick: () => setScenarios(true) }]}
            />
          </div>
          <div className="pb-scroll" key={route.path}>
            <div className="pb-page">
              <Body route={route} />
            </div>
          </div>
          <div className="pb-pane__bottom">
            <BottomBar
              items={NAV.map((n) => ({ ...n, badge: n.value === 'studies' && live ? live : undefined }))}
              value={section}
              onValueChange={(v) => go(NAV.find((n) => n.value === v).path)}
            />
          </div>
        </div>
        <ScenariosModal open={scenarios} onClose={() => setScenarios(false)} />
      </div>
    );
  }
  return (
    <div className="pb">
      <aside className="pb-side" aria-label="Probe">
        <a className="pb-brand" href="#/" aria-label="Probe, home">
          <span className="pb-brand__mark">
            <I.Target04 size={20} />
          </span>
          <b>Probe</b>
        </a>
        <List aria-label="Main navigation" spacing="sm">
          {NAV.map((n) => (
            <ListItem
              key={n.value}
              icon={n.value === section ? n.activeIcon : n.icon}
              active={n.value === section}
              onClick={() => go(n.path)}
              details={n.value === 'studies' && live ? <Badge type="counter" size="md" variant="primary" label={live} /> : undefined}
            >
              {n.label}
            </ListItem>
          ))}
        </List>
        <div className="pb-grow" />
        <div className="pb-stack">
          <ScenariosMenu
            placement="top-start"
            trigger={(tp) => (
              <Button variant="primary" icon={<I.Zap />} width="100%" {...tp}>
                Demo scenarios
              </Button>
            )}
          />
          <Divider />
          <div className="pb-row">
            <Avatar name={ME.name} size="md" tooltip={false} />
            <div className="pb-grow pb-name">
              <b>{ME.name}</b>
              <span className="pb-muted">Northwind Studio</span>
            </div>
          </div>
          <span className="pb-muted pb-small">
            {'A baseui example with mock data. '}
            <Link href="../../#/">Back to the docs</Link>
          </span>
        </div>
      </aside>
      <main className="pb-main">
        <div className="pb-scroll" key={route.path}>
          <div className="pb-page">
            <Body route={route} />
          </div>
        </div>
      </main>
    </div>
  );
}

function Probe() {
  const route = useRoute();
  const [first, second] = route.parts;
  if (first === 'run') return <Runner id={second} preview={route.query.preview === '1'} key={`${second}${route.query.preview}`} />;
  return <Shell route={route} />;
}

createRoot(document.getElementById('root')).render(
  <ToastProvider placement="top-center">
    <StoreProvider>
      <Probe />
    </StoreProvider>
  </ToastProvider>,
);
