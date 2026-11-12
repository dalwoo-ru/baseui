import { useState, useEffect } from '../../../src/react.js';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Dropdown } from '../../../src/components/Dropdown.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { List, ListItem } from '../../../src/components/List.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { SearchInput } from '../../../src/components/SearchInput.jsx';
import { Switch } from '../../../src/components/Switch.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { useOverlays } from './overlays.jsx';
import { useStore } from './store.jsx';
import { TOPICS, OTHER, plural, groupRequests } from './core.js';
import { LinkDialog } from './link-dialog.jsx';
import { Emoji } from './emoji.jsx';
import { Panel } from './panel.jsx';

export const agoText = (n) => (n === 0 ? 'сегодня' : n === 1 ? 'вчера' : `${plural(n, 'день', 'дня', 'дней')} назад`);
const count = (n) => plural(n, 'запрос', 'запроса', 'запросов');
const short = (t) => (t.length > 60 ? `${t.slice(0, 57).trim()}…` : t);

/** What the team does with requests: one button, "to a hypothesis", opens the dialog; a request can also be moved to another topic or skipped. */
function useRequestActions() {
  const store = useStore();
  const overlays = useOverlays();
  const { toast } = useToast();
  const [linking, setLinking] = useState(null);
  const link = (requests, topic, name) => setLinking({ requests, topic, name });
  const done = ({ id, name, attached, unrated }) => {
    const n = linking.requests.length;
    setLinking(null);
    toast({ message: attached ? `${name}: ещё ${count(n)}` : `Добавлено: ${name}`, status: 'success', action: { label: !attached && unrated ? 'Оценить' : 'Открыть', onClick: () => overlays.open('hyp', id) } });
  };
  const dialog = linking && <LinkDialog requests={linking.requests} topic={linking.topic} name={linking.name} onClose={() => setLinking(null)} onDone={done} />;
  return { link, dialog };
}

/** What happened to a request: new, added to a hypothesis, or skipped. */
const statusOf = (store, r) => (r.hypothesis ? store.byId(r.hypothesis)?.name || '—' : 'Новый');
const handled = (r) => !!r.hypothesis;

/** The action of a request: "attach" and the rest for a new one (as an icon with `compact`), the way back for one that is done. */
function RequestAction({ r, actions, compact = false }) {
  const store = useStore();
  const name = r.topic.id === 'other' ? short(r.text) : r.topic.title;
  if (handled(r)) return <IconButton variant="ghost" size="sm" label="Отвязать от гипотезы" icon={<Icon name="LinkBroken01" size={20} />} onClick={() => store.restoreRequests([r.id])} data-test-id={`unlink-${r.id}`} />;
  return (
    <span className="vd-req-act">
      {compact
        ? <IconButton variant="ghost" size="sm" label="Прикрепить" icon={<Icon name="Paperclip" size={20} />} onClick={() => actions.link([r], r.topic, name)} data-test-id="request-link" />
        : <Button variant="secondary" size="sm" label="Прикрепить" onClick={() => actions.link([r], r.topic, name)} data-test-id="request-link" />}
    </span>
  );
}

/** The paperclip of a group of a hypothesis, in the secondary color. */
const Clip = () => <span className="vd-dim vd-clip" title="Прикреплено к гипотезе"><Icon name="Paperclip" size={20} /></span>;

/** One group: its title, what to do with it, and its requests, the new ones marked. A group of a hypothesis is named like the hypothesis and opens it. */
function TopicDetail({ group, actions, inDrawer = false }) {
  const store = useStore();
  const overlays = useOverlays();
  const { open, all } = group;
  const isHyp = group.kind === 'hypothesis';
  const mixed = all.some(handled);
  const todo = group.id !== 'other' && open.length > 0;
  return (
    <section className="vd-topic" data-test-id={`topic-${group.id}`} aria-label={group.title}>
      <header className="vd-topic__head">
        <div className="vd-topic__title">
          {!inDrawer && <h2 className="vd-h3 vd-topic__h"><span><Emoji value={group.emoji} />{group.title}</span>{isHyp && <Clip />}</h2>}
        </div>
        {(isHyp || todo) && (
          <div className="vd-topic__act">
            {isHyp
              ? <Button variant="secondary" size="sm" label="Гипотеза" onClick={() => overlays.open('hyp', group.fit)} data-test-id="topic-hypothesis" />
              : <Button variant="primary" size="sm" label="Прикрепить" icon={<Icon name="Paperclip" size={20} />} onClick={() => actions.link(open, { hypothesis: group.fit }, group.title)} data-test-id="topic-primary" />}
          </div>
        )}
      </header>
      <ul className="vd-reqs">
        {all.map((r) => (
          <li key={r.id} data-test-id={`request-${r.id}`}>
            <div>
              <p className="vd-text" data-user-content>{r.text}</p>
              <span className="vd-dim vd-reqs__meta">{mixed && !handled(r) && <Badge size="sm" variant="primary" label="Новый" />}{r.source} · {agoText(r.ago)}{handled(r) ? ` · ${statusOf(store, r)}` : ''}</span>
            </div>
            <RequestAction r={r} actions={actions} compact />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The requests as a list: when, what, where from, which topic (the hypothesis, with the paperclip, when it is attached), and the action. */
function RequestsList({ data, actions }) {
  const store = useStore();
  const topicOf = (r) => {
    const hyp = r.hypothesis && store.byId(r.hypothesis);
    if (hyp) return <span className="vd-topic__h"><span><Emoji value={hyp.emoji} />{hyp.name}</span><Clip /></span>;
    return r.topic.id === 'other' ? 'Без темы' : <><Emoji value={r.topic.emoji} />{r.topic.title}</>;
  };
  const topicKey = (r) => (r.hypothesis && store.byId(r.hypothesis)?.name) || r.topic.title;
  const all = [
    { key: 'ago', header: 'Когда', sortable: true, sortValue: (r) => -r.ago, width: pixel(130), renderCell: (r) => agoText(r.ago) },
    { key: 'text', header: 'Запрос', width: proportional(5, { minWidth: 220 }), renderCell: (r) => <span data-user-content>{r.text}</span> },
    { key: 'source', header: 'Источник', sortable: true, width: pixel(170), renderCell: (r) => r.source },
    { key: 'topic', header: 'Тема', sortable: true, sortValue: topicKey, width: proportional(3, { minWidth: 180 }), renderCell: topicOf },
    { key: 'act', header: '', align: 'end', width: pixel(120), renderCell: (r) => <RequestAction r={r} actions={actions} compact /> },
  ];
  const columns = all;
  return <Table caption="Запросы" data={data} columns={columns} framed={false} inset defaultSort={{ key: 'ago', direction: 'desc' }} verticalAlign="top" density="spacious" emptyState="Запросов нет" data-test-id="list" />;
}

/** Where the requests come from: each source can be turned on or off. Only the owner of the team changes them. */
function SourcesDrawer({ onClose }) {
  const store = useStore();
  const owner = store.can('sources');
  return (
    <Drawer open onOpenChange={(o) => !o && onClose()} side="right" title="Источники">
      <ul className="vd-sources" data-test-id="sources">
        {store.sources.map((x) => (
          <li key={x.name}><Switch label={x.name} checked={x.on} disabled={!owner} onCheckedChange={() => store.toggleSource(x.name)} /></li>
        ))}
      </ul>
      {!owner && <p className="vd-note">Источники настраивает владелец команды</p>}
    </Drawer>
  );
}

/** The requests: new ones to sort, or all; by topic or as a list. The frame, the bar and the place of everything are the same in the four cases. */
export function Requests() {
  const store = useStore();
  const [view, setView] = useState('topics');
  const [scope, setScope] = useState('all');
  const [picked, setPicked] = useState(null);
  const [sources, setSources] = useState(false);
  const [query, setQuery] = useState('');        // the search of the requests, on the right of the bar
  const [topicQuery, setTopicQuery] = useState('');   // the search of the topics, above the topics
  const actions = useRequestActions();
  const found = (t, q = query) => String(t).toLowerCase().includes(q.trim().toLowerCase());
  // two sets: all the requests, and the ones that no hypothesis has (not skipped)
  const free = (r) => !r.hypothesis;
  const inScope = (scope === 'free' ? store.requests.filter(free) : store.requests);
  // the search of the requests looks at the text, the source and the topic of a request, in the topics and in the list alike
  const pool = query.trim() ? inScope.filter((r) => found(r.text) || found(r.source) || found(r.topic.title)) : inScope;
  const freeCount = store.requests.filter(free).length;
  const everyGroup = groupRequests(pool, (id) => store.byId(id)?.name || null, (id) => store.byId(id)?.emoji || '');
  const groups = everyGroup.filter((g) => !topicQuery.trim() || found(g.title, topicQuery));
  const shown = pool;
  // the list of topics in three blocks, told apart by dividers only: the topics with no hypothesis, the requests with no topic, the topics with a hypothesis
  const inBlocks = (gs) => [gs.filter((g) => g.kind === 'topic' && g.id !== 'other'), gs.filter((g) => g.id === 'other'), gs.filter((g) => g.kind === 'hypothesis')].filter((b) => b.length > 0);
  const blocks = inBlocks(groups);
  const ordered = blocks.flat();
  // when the search of the topics finds nothing, the topic that was open stays open on the right
  const everyOrdered = inBlocks(everyGroup).flat();
  const selected = ordered.find((g) => g.id === picked) || everyOrdered.find((g) => g.id === picked) || ordered[0] || everyOrdered[0] || null;
  // a group that is gone from the list is not picked any more, so it does not open again when it comes back
  useEffect(() => { if (picked && !everyGroup.some((g) => g.id === picked)) setPicked(null); }, [picked, everyGroup.length]);
  const bar = {
    start: (
      <>
        <SegmentedControl label="Вид" showLabel={false} size="sm" className="vd-ctl" value={view} onValueChange={setView} options={[{ value: 'topics', label: 'По темам' }, { value: 'list', label: 'Списком' }]} />
        <SegmentedControl label="Какие" showLabel={false} size="sm" className="vd-ctl" value={scope} onValueChange={setScope} showCounter options={[{ value: 'all', label: 'Все', counter: store.requests.length }, { value: 'free', label: 'Без гипотезы', counter: freeCount }]} />
        <Button variant="secondary" size="sm" look="toggle" className="vd-ctl" label="Источники" onClick={() => setSources(true)} data-test-id="sources-open" />
      </>
    ),
    end: <SearchInput label="Поиск по запросам" placeholder="Поиск по запросам" labelPlacement="none" size="sm" textSize={14} className="vd-ctl" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} data-test-id="search" />,
  };
  return (
    <div className="vd-wrap vd-page vd-page--fill">
      <header className="vd-head"><h1 className="vd-h2">Запросы</h1></header>
      <Panel className="vd-panel--fill" split={view === 'topics' && pool.length > 0} {...bar}>
        {inScope.length === 0 ? (
          <Status status="neutral" title="Запросов нет" description="Когда они придут, они появятся здесь" actionLabel="Все запросы" onAction={() => setScope('all')} />
        ) : (view === 'list' ? shown.length === 0 : pool.length === 0) ? (
          <Status status="neutral" icon={<Icon name="SearchSm" size={28} />} title="Ничего не найдено" description="Попробуйте изменить запрос" actionLabel="Сбросить поиск" onAction={() => { setQuery(''); setTopicQuery(''); }} />
        ) : view === 'list' ? (
          <RequestsList data={shown} actions={actions} />
        ) : (
          <div className="vd-inbox">
            <div className="vd-island vd-inbox__list">
              <SearchInput label="Поиск по темам" placeholder="Поиск по темам" labelPlacement="none" size="sm" textSize={14} className="vd-ctl" value={topicQuery} onChange={(e) => setTopicQuery(e.target.value)} onClear={() => setTopicQuery('')} data-test-id="search-topics" />
              <div className="bui-list-scroll vd-inbox__scroll">
              {ordered.length === 0 && <Status status="neutral" icon={<Icon name="SearchSm" size={28} />} title="Ничего не найдено" description="Попробуйте изменить запрос" actionLabel="Сбросить поиск" onAction={() => setTopicQuery('')} />}
              {blocks.map((block, i) => (
                <List key={block[0].id} size="md" spacing="md" divider={i < blocks.length - 1} aria-label="Темы">
                  {block.map((g) => (
                    <ListItem
                      key={g.id} current={selected?.id === g.id} onClick={() => { setPicked(g.id); store.markRead(g.all.filter((x) => !x.read).map((x) => x.id)); }} data-test-id={`group-${g.id}`}
                      details={<span className="vd-det">{g.kind === 'hypothesis' && <Clip />}<Badge size="sm" variant={g.unread > 0 ? 'critical' : 'secondary'} type="counter" label={g.unread > 0 ? g.unread : g.all.length} /></span>}
                    ><Emoji value={g.emoji} />{g.title}</ListItem>
                  ))}
                </List>
              ))}
              </div>
            </div>
            {selected && <div className="vd-island vd-inbox__detail"><TopicDetail group={selected} actions={actions} /></div>}
          </div>
        )}
      </Panel>
      {sources && <SourcesDrawer onClose={() => setSources(false)} />}
      {actions.dialog}
    </div>
  );
}
