import { useState } from '../../../src/react.js';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { AlertDialog } from '../../../src/components/AlertDialog.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { Slider } from '../../../src/components/Slider.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { VALUE_LABELS, days, num } from './core.js';
import { HYPOTHESES } from './data.js';

const Part = ({ title, children }) => (
  <section className="vd-part">
    <h3 className="vd-h4">{title}</h3>
    {children}
  </section>
);

/** One hypothesis in full: the facts, the assumptions with their reasons (and the sliders to disagree with them), and how the benefit is made. */
export function HypothesisDrawer({ id }) {
  const store = useStore();
  const { toast } = useToast();
  const mobile = useMedia('(max-width: 767px)');
  const [removing, setRemoving] = useState(false);
  const h = store.byId(id);
  const close = () => go('/');
  if (!h) {
    return (
      <Drawer open onOpenChange={(o) => !o && close()} side={mobile ? 'bottom' : 'right'} title="Гипотеза не найдена">
        <Status status="neutral" title="Такой гипотезы нет" description="Возможно, её убрали из списка" actionLabel="К списку" onAction={close} />
      </Drawer>
    );
  }
  const s = store.scores[h.id];
  const base = HYPOTHESES.find((x) => x.id === h.id);
  const changed = base && (base.value !== h.value || base.confidence !== h.confidence);
  const inPlan = store.plan.includes(h.id);
  const comparing = store.compare.includes(h.id);
  const w = store.demandWeight / 100;
  return (
    <Drawer
      open
      onOpenChange={(o) => !o && close()}
      side={mobile ? 'bottom' : 'right'}
      title={h.name}
      subtitle={`${h.kind} · ${h.requests} запросов · ${days(h.days)}`}
      primaryAction={<Button variant={inPlan ? 'secondary' : 'primary'} label={inPlan ? 'Убрать из плана' : 'В план'} icon={<Icon name={inPlan ? 'Minus' : 'Plus'} size={20} />} onClick={() => store.togglePlan(h.id)} data-test-id="drawer-plan" />}
      secondaryAction={<Button variant="secondary" label={comparing ? 'Убрать из сравнения' : 'Добавить к сравнению'} onClick={() => store.toggleCompare(h.id)} />}
    >
      <Stack relation="group">
        {h.what && <p className="vd-text">{h.what}</p>}
        <Part title="Что известно">
          <dl className="vd-facts">
            <div><dt>Запросы за месяц</dt><dd>{h.requests}</dd></div>
            <div><dt>Оценка разработки</dt><dd>{days(h.days)}</dd></div>
          </dl>
          <p className="vd-note">{h.evidence}</p>
        </Part>
        <Part title="Допущения команды">
          <p className="vd-note">Это не факты, а мнение команды. С ними можно не согласиться: польза и рекомендация пересчитаются сразу</p>
          <Stack relation="related">
            <Stack relation="tight">
              <Slider label={`Ценность для пользователя: ${VALUE_LABELS[h.value]}`} min={1} max={5} step={1} value={h.value} onValueChange={(v) => store.setAssumption(h.id, { value: v })} data-test-id="drawer-value" />
              <p className="vd-note">{h.why}</p>
            </Stack>
            <Stack relation="tight">
              <Slider label={`Уверенность: ${Math.round(h.confidence)}%`} min={5} max={100} step={5} value={h.confidence} onValueChange={(v) => store.setAssumption(h.id, { confidence: v })} data-test-id="drawer-confidence" />
              <p className="vd-note">{h.sure}</p>
            </Stack>
          </Stack>
          {changed && <Button variant="ghost" size="sm" label="Вернуть исходные допущения" onClick={() => store.resetAssumptions(h.id)} />}
        </Part>
        <Part title="Как получилась польза">
          <ul className="vd-calc">
            <li><span>Спрос</span><b>{num(s.demand)}</b><i>× {num(w * 100)}%</i></li>
            <li><span>Ценность</span><b>{num(s.worth)}</b><i>× {num((1 - w) * 100)}%</i></li>
            <li><span>Уверенность</span><b>{Math.round(h.confidence)}%</b><i>множитель</i></li>
            <li data-total><span>Ожидаемая польза</span><b>{num(s.benefit, 1)}</b><i>из 100</i></li>
            <li data-total><span>Польза в день</span><b>{num(s.perDay, 1)}</b><i>÷ {days(h.days)}</i></li>
          </ul>
        </Part>
        {h.risk && <Part title="Главный риск"><p className="vd-text">{h.risk}</p></Part>}
        <Button variant="ghost" size="sm" label="Убрать гипотезу из списка" icon={<Icon name="Trash01" size={20} />} onClick={() => setRemoving(true)} />
      </Stack>
      <AlertDialog open={removing} onOpenChange={setRemoving} title="Убрать гипотезу?" description={`«${h.name}» исчезнет из списка, плана и сравнения. Вернуть убранные гипотезы можно в списке`} confirmLabel="Убрать" cancelLabel="Отмена" destructive onConfirm={() => { store.removeHypothesis(h.id); setRemoving(false); toast({ message: `Убрано: ${h.name}` }); close(); }} />
    </Drawer>
  );
}
