import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useMedia } from './util.js';
import { useStore } from './store.jsx';
import { Panel } from './panel.jsx';

const when = (iso) => new Date(iso).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** What the people of the team did in the product: who, when and what. */
export function Activity() {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const who = (id) => store.authorOf(id)?.name || 'Неизвестный';
  const all = [
    { key: 'at', header: 'Когда', sortable: true, sortValue: (a) => a.at, width: pixel(190), renderCell: (a) => <span className="vd-dim">{when(a.at)}</span> },
    { key: 'by', header: 'Кто', width: pixel(mobile ? 130 : 220), renderCell: (a) => who(a.by) },
    { key: 'text', header: 'Что сделал', width: proportional(3, { minWidth: 180 }), renderCell: (a) => a.text },
  ];
  const columns = mobile ? all.filter((c) => c.key !== 'at') : all;
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head"><h1 className="vd-h2">История действий</h1></header>
      <Panel>
        {store.activity.length === 0
          ? <Status status="neutral" icon={<Icon name="Clock" size={28} />} title="Действий пока нет" />
          : <Table caption="История действий" data={store.activity} columns={columns} framed={false} inset density="spacious" defaultSort={{ key: 'at', direction: 'desc' }} data-test-id="activity" />}
      </Panel>
    </div>
  );
}
