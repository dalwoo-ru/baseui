import { useState } from '../../../src/react.js';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { DEFAULTS, confidenceName, valueName, days, daysName, daysOf, num, dateRu, VERDICTS, PENDING } from './core.js';
import { agoText } from './requests.jsx';
import { EditDialog } from './edit-dialog.jsx';
import { DecisionDialog } from './decision-dialog.jsx';

const Part = ({ title, children }) => (
  <section className="vd-part">
    <h3 className="vd-h4">{title}</h3>
    {children}
  </section>
);

/** One value with what it rests on. */
const Fact = ({ label, value, why }) => (
  <div className="vd-fact">
    <dt>{label}</dt>
    <dd><b>{value}</b>{why ? <span className="vd-note">{why}</span> : null}</dd>
  </div>
);

/** One hypothesis to read: the facts, the assessments with their reasons, how the benefit is made, the requests attached to it. Editing is the dialog of the button "Редактировать". */
export function HypothesisDrawer({ id }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const [editing, setEditing] = useState(false);
  const [deciding, setDeciding] = useState(false);
  const h = store.byId(id);
  // back to the page the card was opened from (the list, the planning, the requests); a card opened by its link goes to the list
  const close = () => (history.length > 1 ? history.back() : go('/'));
  if (!h) {
    return (
      <Drawer open onOpenChange={(o) => !o && close()} side={mobile ? 'bottom' : 'right'} title="Гипотеза не найдена">
        <Status status="neutral" title="Гипотезы нет" actionLabel="К списку" onAction={close} />
      </Drawer>
    );
  }
  const s = store.scores[h.id];
  const w = DEFAULTS.demandWeight / 100;
  const linked = store.linkedTo(h.id);
  return (
    <Drawer
      open
      onOpenChange={(o) => !o && close()}
      side={mobile ? 'bottom' : 'right'}
      title={h.name}
      subtitle={`${h.by && store.authorOf(h.by) ? `Добавил ${store.authorOf(h.by).name}` : h.kind}${h.at ? `, ${dateRu(h.at)}` : ''}`}
      primaryAction={<Button variant="primary" label={h.verdict ? 'Изменить решение' : 'Принять решение'} icon={<Icon name="Flag01" size={20} />} onClick={() => setDeciding(true)} data-test-id="drawer-decide" />}
      secondaryAction={<Button variant="secondary" label="Редактировать" icon={<Icon name="Edit01" size={20} />} onClick={() => setEditing(true)} data-test-id="drawer-edit" />}
    >
      <Stack relation="group">
        {h.what && <p className="vd-text">{h.what}</p>}
        <Part title="Решение">
          {h.verdict ? (
            <div className="vd-fact">
              <Badge size="sm" variant={VERDICTS[h.verdict.decision].badge} label={VERDICTS[h.verdict.decision].label} />
              {h.verdict.note && <p className="vd-text" data-user-content>{h.verdict.note}</p>}
              <span className="vd-dim">{store.authorOf(h.verdict.by)?.name || 'Команда'}, {dateRu(h.verdict.at)}</span>
            </div>
          ) : <p className="vd-dim">{PENDING}</p>}
        </Part>
        <Part title="Оценки">
          <dl className="vd-facts vd-facts--rows">
            <Fact label="Ценность для пользователя" value={valueName(h.value)} why={h.why} />
            <Fact label="Уверенность" value={confidenceName(h.confidence)} why={h.sure} />
            <Fact label="Сложность" value={daysName(h.days)} why={h.daysWhy} />
          </dl>
        </Part>
        {linked.length > 0 && (
          <Part title="Запросы из раздела">
            <ul className="vd-quotes">
              {linked.map((r) => <li key={r.id}><p className="vd-text" data-user-content>{r.text}</p><span className="vd-dim">{r.source} · {agoText(r.ago)}</span></li>)}
            </ul>
          </Part>
        )}
        <Part title="Как получилась польза">
          <ul className="vd-calc">
            <li><span>Спрос</span><b>{num(s.demand)}</b><i>× {num(w * 100)}%</i></li>
            <li><span>Ценность</span><b>{num(s.worth)}</b><i>× {num((1 - w) * 100)}%</i></li>
            <li><span>Уверенность</span><b>{confidenceName(h.confidence)}</b><i>{h.confidence == null ? 'как низкая' : `× ${h.confidence}%`}</i></li>
            <li data-total><span>Ожидаемая польза</span><b>{num(s.benefit, 1)}</b><i>из 100</i></li>
            <li data-total><span>Польза в день</span><b>{num(s.perDay, 1)}</b><i>÷ {days(daysOf(h))}{h.days == null ? ' (как средняя)' : ''}</i></li>
          </ul>
        </Part>
        {h.risk && <Part title="Главный риск"><p className="vd-text">{h.risk}</p></Part>}
      </Stack>
      {deciding && <DecisionDialog h={h} onClose={() => setDeciding(false)} />}
      {editing && <EditDialog h={h} onClose={() => setEditing(false)} onRemoved={close} />}
    </Drawer>
  );
}
