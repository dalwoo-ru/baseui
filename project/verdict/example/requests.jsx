import { useState } from '../../../src/react.js';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { Dropdown } from '../../../src/components/Dropdown.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Table, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../../src/components/Table.jsx';
import { Switch } from '../../../src/components/Switch.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { Form } from '../../../src/components/Form.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { TOPICS, OTHER, plural } from './core.js';
import { SOURCE_KINDS } from './data.js';
import { AddDialog } from './add-dialog.jsx';

export const agoText = (n) => (n === 0 ? 'сегодня' : n === 1 ? 'вчера' : `${plural(n, 'день', 'дня', 'дней')} назад`);
const count = (n) => plural(n, 'запрос', 'запроса', 'запросов');
const short = (t) => (t.length > 60 ? `${t.slice(0, 57).trim()}…` : t);

/** What the team does with requests: attach them to a hypothesis, start a hypothesis from them, or move one to another topic. */
function useRequestActions() {
  const store = useStore();
  const { toast } = useToast();
  const [creating, setCreating] = useState(null);
  const attach = (requests, hypothesisId) => {
    const h = store.byId(hypothesisId);
    store.attachRequests(requests.map((r) => r.id), h.id, { count: true });
    toast({ message: `${h.name}: ещё ${count(requests.length)}`, status: 'success', action: { label: 'Открыть', onClick: () => go(`/h/${h.id}`) } });
  };
  const create = (requests, name) => setCreating({ requests, name });
  const created = (id, name, unrated) => {
    store.attachRequests(creating.requests.map((r) => r.id), id);
    setCreating(null);
    toast({ message: `Добавлено: ${name}`, status: 'success', action: { label: unrated ? 'Оценить' : 'Открыть', onClick: () => go(`/h/${id}`) } });
  };
  const dialog = creating && <AddDialog initial={{ name: creating.name, requests: creating.requests.length }} onClose={() => setCreating(null)} onAdded={created} />;
  return { attach, create, dialog };
}

/** The hypotheses of the team as menu items, the one the topic fits first. */
function hypothesisOptions(store, topic) {
  const fit = topic?.hypothesis;
  const list = [...store.hyps].sort((a, b) => Number(b.id === fit) - Number(a.id === fit));
  return list.map((h) => ({ value: h.id, label: h.name, details: h.id === fit ? 'Подходит по теме' : undefined }));
}

/** The head of a topic: its title, how many requests, the hypothesis it fits, and what to do with the ones not used yet. */
function GroupRow({ group, actions, span }) {
  const store = useStore();
  const { topic, open, all } = group;
  const fit = topic.hypothesis ? store.byId(topic.hypothesis) : null;
  return (
    <TableRow className="vd-group" data-test-id={`group-${topic.id}`}>
      <TableCell colSpan={span}>
        <div className="vd-group__in">
          <div className="vd-group__title">
            <b>{topic.title}</b>
            {topic.id !== 'other' && <Badge size="sm" variant="secondary" label={topic.category} />}
            <span className="vd-dim">{count(all.length)}{fit && open.length ? ` · ${fit.name} ${fit.requests ?? 0} → ${(fit.requests ?? 0) + open.length}` : ''}</span>
          </div>
          {open.length > 0 && topic.id !== 'other' && (
            <div className="vd-group__act">
              <Button variant="secondary" size="sm" label="Создать гипотезу" onClick={() => actions.create(open, topic.title)} data-test-id="group-create" />
              <Dropdown
                label="Добавить к гипотезе" size="sm" selectable={false} options={hypothesisOptions(store, topic)}
                onValueChange={(id) => actions.attach(open, id)}
                trigger={<Button variant="secondary" size="sm" label="Добавить к гипотезе" endContent={<Icon name="ChevronDown" size={20} />} data-test-id="group-attach" />}
              />
            </div>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

/** The menu of one request: a hypothesis from it, an addition to one, or another topic. */
function RowMenu({ r, actions }) {
  const store = useStore();
  const options = [
    { value: 'new', label: 'Создать гипотезу', icon: <Icon name="Plus" size={20} /> },
    { type: 'group', label: 'Добавить к гипотезе' },
    ...hypothesisOptions(store, r.topic).map((o) => ({ ...o, value: `h:${o.value}` })),
    { type: 'group', label: 'Перенести в тему' },
    ...[...TOPICS, OTHER].filter((t) => t.id !== r.topic.id).map((t) => ({ value: `t:${t.id}`, label: t.id === 'other' ? 'Без темы' : t.title })),
  ];
  const pick = (v) => {
    if (v === 'new') actions.create([r], short(r.topic.id === 'other' ? r.text : r.topic.title));
    else if (v.startsWith('h:')) actions.attach([r], v.slice(2));
    else store.moveRequest(r.id, v.slice(2));
  };
  return <Dropdown label={`Действия с запросом`} size="sm" selectable={false} options={options} onValueChange={pick} trigger={<IconButton variant="ghost" size="sm" label="Действия с запросом" icon={<Icon name="DotsHorizontal" size={20} />} />} />;
}

/** Where the requests come from: each source can be on or off, and the team can add its own. Only the owner of the team changes them. */
function SourcesDrawer({ onClose }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const [name, setName] = useState('');
  const [kind, setKind] = useState(SOURCE_KINDS[0]);
  const owner = store.can('sources');
  const taken = (v) => store.sources.some((x) => x.name.toLowerCase() === v.trim().toLowerCase());
  const add = () => { store.addSource({ name: name.trim(), kind }); setName(''); };
  return (
    <Drawer open onOpenChange={(o) => !o && onClose()} side={mobile ? 'bottom' : 'right'} title="Источники" subtitle={store.team.name}>
      <Stack relation="group">
        <ul className="vd-sources" data-test-id="sources">
          {store.sources.map((x) => (
            <li key={x.name}>
              <Switch label={x.name} checked={x.on} disabled={!owner} onCheckedChange={() => store.toggleSource(x.name)} />
              <span className="vd-dim">{x.kind} · {count(store.sourceCounts[x.name] || 0)}</span>
            </li>
          ))}
        </ul>
        {owner ? (
          <Form onSubmit={add} data-test-id="source-form">
            <TextInput label="Свой источник" value={name} onChange={(e) => setName(e.target.value)} validate={(v) => (!v.trim() ? 'Назовите источник' : taken(v) ? 'Такой источник уже есть' : null)} data-test-id="source-name" />
            <SelectInput label="Тип" options={SOURCE_KINDS.map((k) => ({ value: k, label: k }))} value={kind} onValueChange={setKind} />
            <Button variant="primary" size="lg" type="submit" label="Добавить источник" icon={<Icon name="Plus" size={20} />} data-test-id="source-add" />
          </Form>
        ) : <p className="vd-note">Источники настраивает владелец команды</p>}
      </Stack>
    </Drawer>
  );
}

/** All the requests in one table, grouped by topic. The head of a topic acts on its requests, the menu of a row on one request. */
export function Requests() {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const [sources, setSources] = useState(false);
  const actions = useRequestActions();
  const order = [...TOPICS, OTHER];
  const groups = order
    .map((topic) => {
      const all = store.requests.filter((r) => r.topic.id === topic.id);
      return { topic, all, open: all.filter((r) => !r.hypothesis) };
    })
    .filter((g) => g.all.length)
    .sort((a, b) => Number(a.topic.id === 'other') - Number(b.topic.id === 'other') || b.open.length - a.open.length || b.all.length - a.all.length);
  const span = mobile ? 2 : 5;
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head">
        <h1 className="vd-h2">Запросы</h1>
        <Button variant="secondary" size="sm" label={`Источники (${store.sources.filter((x) => x.on).length})`} icon={<Icon name="Link01" size={20} />} onClick={() => setSources(true)} data-test-id="sources-open" />
      </header>
      {groups.length === 0 ? <Status status="neutral" title="Запросов нет" /> : (
        <Table caption="Запросы по темам" hoverable data-test-id="requests">
          {mobile ? <colgroup><col className="vd-c-text-m" /><col className="vd-c-act-m" /></colgroup> : <colgroup><col className="vd-c-text" /><col className="vd-c-source" /><col className="vd-c-when" /><col className="vd-c-hyp" /><col className="vd-c-act" /></colgroup>}
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Запрос</TableHeaderCell>
              {!mobile && <TableHeaderCell>Источник</TableHeaderCell>}
              {!mobile && <TableHeaderCell>Когда</TableHeaderCell>}
              {!mobile && <TableHeaderCell>Гипотеза</TableHeaderCell>}
              <TableHeaderCell align="end"><span className="bui-visually-hidden">Действия</span></TableHeaderCell>
            </TableRow>
          </TableHeader>
          {groups.map((g) => (
            <TableBody key={g.topic.id}>
              <GroupRow group={g} actions={actions} span={span} />
              {g.all.map((r) => (
                <TableRow key={r.id} data-test-id={`request-${r.id}`}>
                  <TableCell><span data-user-content>{r.text}</span>{mobile && <span className="vd-dim vd-row__sub">{r.source} · {agoText(r.ago)}</span>}</TableCell>
                  {!mobile && <TableCell><span className="vd-dim">{r.source}</span></TableCell>}
                  {!mobile && <TableCell><span className="vd-dim">{agoText(r.ago)}</span></TableCell>}
                  {!mobile && <TableCell>{r.hypothesis && store.byId(r.hypothesis) ? store.byId(r.hypothesis).name : <span className="vd-dim">—</span>}</TableCell>}
                  <TableCell align="end"><RowMenu r={r} actions={actions} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          ))}
        </Table>
      )}
      {sources && <SourcesDrawer onClose={() => setSources(false)} />}
      {actions.dialog}
    </div>
  );
}
