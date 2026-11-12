import { useState, useEffect } from '../../../src/react.js';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { AlertDialog } from '../../../src/components/AlertDialog.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Avatar } from '../../../src/components/Avatar.jsx';
import { Popover } from '../../../src/components/Popover.jsx';
import { List, ListItem } from '../../../src/components/List.jsx';
import { Divider } from '../../../src/components/Divider.jsx';
import { ROLES } from './data.js';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, href, useMedia } from './util.js';
import { useStore } from './store.jsx';

const NAV = [
  { path: '/requests', label: 'Запросы', match: (p) => p.startsWith('/requests') },
  { path: '/', label: 'Гипотезы', match: (p) => p === '/' || p.startsWith('/h/') },
  { path: '/decisions', label: 'Решения', match: (p) => p.startsWith('/decisions') || p === '/decide' },
];

function Mark() {
  return (
    <span className="vd-mark" aria-hidden="true">
      <Icon name="Check" size={20} weight={3} />
    </span>
  );
}

/** The top bar: the name, the places of the product, and the settings of the example. */
export function Header({ path }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const { toast } = useToast();
  const [reset, setReset] = useState(false);
  const counts = { '/decisions': store.decisions.length };
  return (
    <header className="vd-top">
      <div className="vd-wrap vd-top__in">
        <a className="vd-brand" href={href('/requests')} aria-label="Вердикт, к запросам">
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
          <Popover placement="bottom-end" label="Профиль" panelClassName="vd-acc__pop" trigger={(props) => <Avatar name={store.user.name} size="md" tooltip={false} aria-label={`Профиль: ${store.user.name}`} data-test-id="profile" {...props} />}>
            <List aria-label="Профиль"><ListItem avatar={<Avatar name={store.user.name} size={48} shape="rounded" tooltip={false} />} subtitle={`${ROLES[store.user.role]} · ${store.team.name}`}>{store.user.name}</ListItem></List>
            <Divider className="vd-acc__div" />
            <List aria-label="Меню профиля">
              <ListItem icon={<Icon name="Clock" size={24} />} onClick={() => go('/activity')}>История действий</ListItem>
              <ListItem icon={<Icon name="RefreshCw01" size={24} />} onClick={() => setReset(true)}>Сбросить пример</ListItem>
              <ListItem icon={<Icon name="LogOut01" size={24} />} onClick={() => { store.logout(); go('/requests'); }} data-test-id="logout">Выйти</ListItem>
            </List>
          </Popover>
        </div>
      </div>
      <AlertDialog open={reset} onOpenChange={setReset} title="Сбросить пример?" description="Допущения, план и журнал вернутся к исходным" confirmLabel="Сбросить" cancelLabel="Отмена" destructive onConfirm={() => { store.reset(); setReset(false); toast({ message: 'Пример сброшен', status: 'success' }); go('/'); }} />
    </header>
  );
}

/** Keeps the theme of the page in step with the store, and puts the page back to the top when the place changes. */
export function useShellEffects(path) {
  const store = useStore();
  useEffect(() => { document.documentElement.setAttribute('data-theme', store.theme); }, [store.theme]);
  // the enhanced motion of the design system: the dialogs, the drawers, the menus, the toasts and the switches move more
  useEffect(() => { document.documentElement.setAttribute('data-motion', 'enhanced'); }, []);
  useEffect(() => { if (!path.startsWith('/h/')) window.scrollTo(0, 0); }, [path]);
}
