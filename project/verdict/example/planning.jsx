import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Dropdown } from '../../../src/components/Dropdown.jsx';
import { ProgressBar } from '../../../src/components/ProgressBar.jsx';
import { List, ListItem } from '../../../src/components/List.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { useOverlays } from './overlays.jsx';
import { useStore } from './store.jsx';
import { days, daysName } from './core.js';
import { Panel } from './panel.jsx';
import { Emoji } from './emoji.jsx';

const dayMonth = (iso, withMonth = true) => new Date(iso).toLocaleDateString('ru-RU', withMonth ? { day: 'numeric', month: 'long' } : { day: 'numeric' });
const period = (sp) => {
  const [a, b] = [new Date(sp.start), new Date(sp.end)];
  return `${dayMonth(sp.start, a.getMonth() !== b.getMonth())} – ${dayMonth(sp.end)}`;
};
const free = (sp) => sp.capacity - sp.load;

/** The menu of a hypothesis: the sprints it can go to, with the free days of each in grey; in a sprint, "Move" is named and "Take out" stands apart under a divider. */
function PlanMenu({ h, current }) {
  const store = useStore();
  const sprints = store.sprints.filter((sp) => sp.id !== current).map((sp) => ({ value: `s:${sp.id}`, label: sp.name, details: `свободно ${days(Math.max(0, free(sp)))}` }));
  const options = current
    ? [{ type: 'group', label: 'Переместить в спринт' }, ...sprints, { type: 'divider' }, { value: 'out', label: 'Убрать из спринта' }]
    : sprints;
  const pick = (v) => (v === 'out' ? store.unplan(h.id) : store.plan(h.id, v.slice(2)));
  const label = current ? 'Ещё про гипотезу в спринте' : 'В спринт';
  return (
    <Dropdown
      label={label} size="sm" selectable={false} options={options} onValueChange={pick}
      trigger={current
        ? <IconButton variant="ghost" size="sm" label={label} icon={<Icon name="DotsHorizontal" size={20} />} data-test-id={`plan-menu-${h.id}`} />
        : <Button variant="secondary" size="sm" label="В спринт" endContent={<Icon name="ChevronDown" size={20} />} data-test-id={`plan-add-${h.id}`} />}
    />
  );
}

/** A hypothesis in the plan: its name opens the card, then its days and what to do with it. */
function PlanRow({ h, current }) {
  const overlays = useOverlays();
  return (
    <li className="vd-plan__row" data-test-id={`plan-row-${h.id}`}>
      <List aria-label={h.name} size="md" spacing="md" className="vd-plan__name">
        <ListItem onClick={() => overlays.open('hyp', h.id)} details={<span className="vd-dim vd-plan__days">{daysName(h.days)}</span>} data-test-id={`plan-open-${h.id}`}><Emoji value={h.emoji} />{h.name}</ListItem>
      </List>
      <PlanMenu h={h} current={current} />
    </li>
  );
}

function Sprint({ sp }) {
  const store = useStore();
  const over = sp.load > sp.capacity;
  return (
    <section className="vd-island vd-plan__sprint" data-test-id={`plan-sprint-${sp.id}`} aria-label={sp.name}>
      <header className="vd-plan__head">
        <div className="vd-plan__title">
          <h2 className="vd-h3">{sp.name}</h2>
          <span className="vd-dim">{period(sp)}</span>
        </div>
        <span className="vd-plan__load">
          {over && <Badge size="sm" variant="warning" label="Не помещается" />}
          <span className={over ? 'vd-num' : 'vd-dim'}>{sp.load} из {days(sp.capacity)}</span>
        </span>
      </header>
      <ProgressBar aria-label={`Загрузка: ${sp.name}`} value={Math.min(sp.load, sp.capacity)} max={sp.capacity} size="sm" status={over ? 'warning' : 'neutral'} />
      {sp.items.length === 0
        ? <p className="vd-dim">Пока пусто: добавьте гипотезу из списка справа</p>
        : <ul className="vd-plan__list">{sp.items.map((h) => <PlanRow key={h.id} h={h} current={sp.id} />)}</ul>}
      {sp.items.length > 0 && (sp.synced
        ? <Button variant="secondary" size="md" disabled label="Синхронизировано с таск-менеджером" icon={<Icon name="Check" size={20} />} data-test-id={`plan-sync-${sp.id}`} />
        : <Button variant="secondary" size="md" label="Отправить в таск-менеджер" icon={<Icon name="Send01" size={20} />} onClick={() => store.syncSprint(sp.id)} data-test-id={`plan-sync-${sp.id}`} />)}

    </section>
  );
}

/** The planning: the hypotheses that the team does, the ones that wait for a sprint, and the sprints with the days they have. */
export function Planning() {
  const store = useStore();
  const waiting = store.unplanned;
  const { toast } = useToast();
  const auto = () => {
    const n = store.autoPlan();
    toast({ message: n ? `Распределено: ${n}` : 'Свободных дней в спринтах не хватает', status: n ? 'success' : 'warning' });
  };
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head"><h1 className="vd-h2">Планирование</h1></header>
      <Panel split>
        <div className="vd-plan">
          <div className="vd-plan__sprints">{store.sprints.map((sp) => <Sprint key={sp.id} sp={sp} />)}</div>
          <section className="vd-island vd-plan__wait" data-test-id="plan-wait" aria-label="Ждут спринта">
            {waiting.length > 0 && <header className="vd-plan__head">
              <h2 className="vd-h3">Ждут спринта<span className="vd-plan__count">{waiting.length}</span></h2>
            </header>}
            {waiting.length === 0
              ? <Status status="success" title="Все гипотезы распределены" description="Можете добавить новые" />
              : (
                <>
                  <ul className="vd-plan__list">{waiting.map((h) => <PlanRow key={h.id} h={h} current={null} />)}</ul>
                  <Button variant="secondary" size="md" label="Распределить автоматически" icon={<Icon name="Zap" size={20} />} onClick={auto} data-test-id="plan-auto" />
                </>
              )}
          </section>
        </div>
      </Panel>
    </div>
  );
}
