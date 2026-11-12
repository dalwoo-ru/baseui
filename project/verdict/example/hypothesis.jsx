import { useState } from '../../../src/react.js';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { go } from './util.js';
import { useStore } from './store.jsx';
import { confidenceName, valueName, daysName, dateRu, VERDICTS, PENDING } from './core.js';
import { agoText } from './requests.jsx';
import { EditDialog } from './edit-dialog.jsx';
import { DecisionDialog } from './decision-dialog.jsx';
import { Emoji } from './emoji.jsx';

const Section = ({ title, action, children }) => (
  <section className="vd-card__sec">
    {action ? <div className="vd-card__head"><h3 className="vd-h4">{title}</h3>{action}</div> : <h3 className="vd-h4">{title}</h3>}
    {children}
  </section>
);

/** One assessment: its name and level on a line, the reason under it. */
const Assessment = ({ label, value, why }) => (
  <li>
    <span className="vd-dim">{label}</span>
    <b>{value}</b>
    {why ? <p className="vd-text" data-user-content>{why}</p> : null}
  </li>
);

/** One hypothesis to read: what it is, the decision about it, the three assessments with their reasons, the requests attached to it. Editing is the dialog of the button "Редактировать". */
export function HypothesisDrawer({ id }) {
  const store = useStore();
  const [editing, setEditing] = useState(false);
  const [deciding, setDeciding] = useState(false);
  const h = store.byId(id);
  // back to the page the card was opened from (the list, the planning, the requests); a card opened by its link goes to the list
  const close = () => (history.length > 1 ? history.back() : go('/'));
  if (!h) {
    return (
      <Drawer open onOpenChange={(o) => !o && close()} side="right" title="Гипотеза не найдена">
        <Status status="neutral" title="Гипотезы нет" description="Возможно, её убрали из списка" actionLabel="К списку" onAction={close} />
      </Drawer>
    );
  }
  const linked = store.linkedTo(h.id);
  const sprint = store.sprints.find((sp) => sp.items.some((x) => x.id === h.id));
  return (
    <Drawer
      open
      onOpenChange={(o) => !o && close()}
      side="right"
      title={<><Emoji value={h.emoji} />{h.name}</>}
      subtitle={(
        <span className="vd-meta">
          {h.by && store.authorOf(h.by) ? <span className="vd-meta__item" title="Автор"><Icon name="User01" size={16} />{store.authorOf(h.by).name}</span> : <span className="vd-meta__item">{h.kind}</span>}
          {h.at && <span className="vd-meta__item" title="Дата"><Icon name="Calendar" size={16} />{dateRu(h.at)}</span>}
        </span>
      )}
      primaryAction={<Button variant="secondary" label="Редактировать" icon={<Icon name="Edit01" size={20} />} onClick={() => setEditing(true)} data-test-id="drawer-edit" />}
    >
      <div className="vd-card">
        {h.what && <p className="vd-text" data-user-content>{h.what}</p>}
        <Section title="Решение" action={<Button variant="secondary" size="sm" label={h.verdict ? 'Изменить решение' : 'Принять решение'} icon={<Icon name="Flag01" size={20} />} onClick={() => setDeciding(true)} data-test-id="drawer-decide" />}>
          {h.verdict ? (
            <div className="vd-card__list">
              <div className="vd-card__who">
                <Badge size="sm" variant={VERDICTS[h.verdict.decision].badge} label={VERDICTS[h.verdict.decision].label} />
                <span className="vd-dim">{store.authorOf(h.verdict.by)?.name || 'Команда'}, {dateRu(h.verdict.at)}</span>
              </div>
              {h.verdict.note && <p className="vd-text" data-user-content>{h.verdict.note}</p>}
              {sprint && <p className="vd-text">В плане: {sprint.name}</p>}
            </div>
          ) : <p className="vd-dim">{PENDING}</p>}
        </Section>
        <Section title="Оценки">
          <ul className="vd-card__list">
            <Assessment label="Ценность для пользователя" value={valueName(h.value)} why={h.why} />
            <Assessment label="Уверенность" value={confidenceName(h.confidence)} why={h.sure} />
            <Assessment label="Сложность" value={daysName(h.days)} why={h.daysWhy} />
          </ul>
        </Section>
        <Section title={`Запросы${linked.length ? ` · ${linked.length}` : ''}`}>
          {linked.length === 0
            ? <p className="vd-dim">К гипотезе ничего не прикреплено</p>
            : (
              <ul className="vd-card__list vd-card__quotes">
                {linked.map((r) => <li key={r.id}><p className="vd-text" data-user-content>{r.text}</p><span className="vd-dim">{r.source} · {agoText(r.ago)}</span></li>)}
              </ul>
            )}
        </Section>
      </div>
      {deciding && <DecisionDialog h={h} onClose={() => setDeciding(false)} />}
      {editing && <EditDialog h={h} onClose={() => setEditing(false)} onRemoved={close} />}
    </Drawer>
  );
}
