import { useState, useEffect } from '../../../src/react.js';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { AlertDialog } from '../../../src/components/AlertDialog.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { CapacityBar } from '../components/capacitybar.jsx';
import { go, href, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { days } from './core.js';

const NAV = [
  { path: '/', label: 'Гипотезы', match: (p) => p === '/' || p.startsWith('/h/') },
  { path: '/compare', label: 'Сравнение', match: (p) => p === '/compare' },
  { path: '/decide', label: 'Решение', match: (p) => p === '/decide' },
  { path: '/log', label: 'Журнал', match: (p) => p.startsWith('/log') },
];

function Mark() {
  return (
    <span className="vd-mark" aria-hidden="true">
      <Icon name="Check" size={20} weight={3} />
    </span>
  );
}

/** The top bar: the name, the four places of the product, and the settings of the example. */
export function Header({ path }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const { toast } = useToast();
  const [reset, setReset] = useState(false);
  const counts = { '/compare': store.compare.length, '/log': store.decisions.length };
  return (
    <header className="vd-top">
      <div className="vd-wrap vd-top__in">
        <a className="vd-brand" href={href('/')} aria-label="Вердикт, к списку гипотез">
          <Mark />
          <span className="vd-brand__name">Вердикт</span>
        </a>
        <nav className="vd-nav" aria-label="Разделы">
          {NAV.map((n) => (
            <a key={n.path} className="vd-nav__link" href={href(n.path)} aria-current={n.match(path) ? 'page' : undefined}>
              {n.label}
              {!mobile && counts[n.path] > 0 && <Badge size="sm" variant={n.match(path) ? 'accent' : 'secondary'} type="counter" label={counts[n.path]} />}
            </a>
          ))}
        </nav>
        <div className="vd-top__tools">
          <IconButton variant="ghost" size="sm" label={store.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'} icon={<Icon name={store.theme === 'dark' ? 'Sun' : 'Moon01'} size={20} />} onClick={() => store.setTheme(store.theme === 'dark' ? 'light' : 'dark')} />
          <IconButton variant="ghost" size="sm" label="Сбросить пример" icon={<Icon name="RefreshCw01" size={20} />} onClick={() => setReset(true)} />
        </div>
      </div>
      <AlertDialog open={reset} onOpenChange={setReset} title="Сбросить пример?" description="Допущения, план, сравнение и журнал вернутся к исходным. Это нельзя отменить" confirmLabel="Сбросить" cancelLabel="Отмена" destructive onConfirm={() => { store.reset(); setReset(false); toast({ message: 'Пример сброшен', status: 'success' }); go('/'); }} />
    </header>
  );
}

/** The plan of the week, always at hand: what is in it, how much of the capacity it takes, and the way to the decision. */
export function PlanTray({ path }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  if (!store.plan.length || path === '/decide') return null;
  const items = store.plan.map((id) => store.byId(id)).filter(Boolean).map((h) => ({ id: h.id, name: h.name, days: h.days }));
  const over = store.planTotals.days > store.capacity + 1e-9;
  return (
    <aside className="vd-tray" aria-label="План недели" data-over={over || undefined}>
      <div className="vd-wrap vd-tray__in">
        <div className="vd-tray__head">
          <strong>План недели</strong>
          <span className="vd-tray__count">{items.length === 1 ? '1 гипотеза' : `${items.length} ${items.length < 5 ? 'гипотезы' : 'гипотез'}`}, {days(store.planTotals.days)} из {days(store.capacity)}</span>
        </div>
        {!mobile && <CapacityBar className="vd-tray__bar" capacity={store.capacity} items={items} size="sm" />}
        <div className="vd-tray__act">
          <Button variant="ghost" size="sm" label="Очистить" onClick={() => store.setPlan([])} />
          <Button variant="primary" size="md" label={mobile ? 'Зафиксировать' : 'Зафиксировать решение'} endContent={mobile ? undefined : <Icon name="ArrowRight" size={20} />} onClick={() => go('/decide')} />
        </div>
      </div>
    </aside>
  );
}

/** Keeps the theme of the page in step with the store, and puts the page back to the top when the place changes. */
export function useShellEffects(path) {
  const store = useStore();
  useEffect(() => { document.documentElement.setAttribute('data-theme', store.theme); }, [store.theme]);
  useEffect(() => { if (!path.startsWith('/h/')) window.scrollTo(0, 0); }, [path]);
}
