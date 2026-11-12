import { useState } from '../../../src/react.js';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { AlertDialog } from '../../../src/components/AlertDialog.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { FormRow } from '../../../src/components/Form.jsx';
import { TextAreaInput } from '../../../src/components/TextAreaInput.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { DEFAULTS, confidenceLevel, confidenceName, days, num, dateRu } from './core.js';
import { LevelChips } from './level-chips.jsx';
import { agoText } from './requests.jsx';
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
        <Status status="neutral" title="Гипотезы нет" actionLabel="К списку" onAction={close} />
      </Drawer>
    );
  }
  const s = store.scores[h.id];
  const base = HYPOTHESES.find((x) => x.id === h.id);
  const changed = base && (base.value !== h.value || base.confidence !== h.confidence);
  const inPlan = store.plan.includes(h.id);
  const w = DEFAULTS.demandWeight / 100;
  return (
    <Drawer
      open
      onOpenChange={(o) => !o && close()}
      side={mobile ? 'bottom' : 'right'}
      title={h.name}
      subtitle={`${h.by && store.authorOf(h.by) ? `Добавил ${store.authorOf(h.by).name}` : h.kind}${h.at ? `, ${dateRu(h.at)}` : ''}`}
      primaryAction={<Button variant={inPlan ? 'secondary' : 'primary'} label={inPlan ? 'Убрать из плана' : 'В план'} icon={<Icon name={inPlan ? 'Minus' : 'Plus'} size={20} />} onClick={() => store.togglePlan(h.id)} data-test-id="drawer-plan" />}
    >
      <Stack relation="group">
        {h.what && <p className="vd-text">{h.what}</p>}
        <Part title="Что известно">
          <Stack relation="related">
            <TextInput label="Название" value={h.name} onChange={(e) => store.setAssumption(h.id, { name: e.target.value })} validate={(t) => (t.trim() ? null : 'Назовите гипотезу')} />
            <FormRow>
              <NumberInput label="Сложность, дней разработки" min={0.5} step={0.5} value={h.days} onValueChange={(n) => Number(n) > 0 && store.setAssumption(h.id, { days: n })} />
              <NumberInput label="Запросов за месяц" min={0} step={1} value={h.requests} onValueChange={(n) => store.setAssumption(h.id, { requests: n === '' ? null : n })} />
            </FormRow>
          </Stack>
          <TextAreaInput label="Почему такая сложность, по желанию" minRows={2} value={h.daysWhy || ''} onChange={(e) => store.setAssumption(h.id, { daysWhy: e.target.value })} />
          {h.requests == null && <p className="vd-note">Нет данных о запросах: спрос считается нулевым</p>}
          {h.evidence && <p className="vd-note">{h.evidence}</p>}
        </Part>
        <Part title="Допущения команды">
          <Stack relation="related">
            <Stack relation="tight">
              <LevelChips title="Ценность для пользователя" level={h.value} onLevel={(n) => store.setAssumption(h.id, { value: n })} data-test-id="drawer-value" />
              <TextAreaInput label="Почему такая ценность, по желанию" minRows={2} value={h.why || ''} onChange={(e) => store.setAssumption(h.id, { why: e.target.value })} />
            </Stack>
            <Stack relation="tight">
              <LevelChips title="Уверенность" level={h.confidence == null ? null : confidenceLevel(h.confidence)} onLevel={(n) => store.setAssumption(h.id, { confidence: n == null ? null : n * 25 })} data-test-id="drawer-confidence" />
              <TextAreaInput label="Почему такая уверенность, по желанию" minRows={2} value={h.sure || ''} onChange={(e) => store.setAssumption(h.id, { sure: e.target.value })} />
            </Stack>
          </Stack>
          {changed && <Button variant="ghost" size="sm" label="Вернуть исходные допущения" onClick={() => store.resetAssumptions(h.id)} />}
        </Part>
        {store.linkedTo(h.id).length > 0 && (
          <Part title="Запросы из раздела">
            <ul className="vd-quotes">
              {store.linkedTo(h.id).map((r) => <li key={r.id}><p className="vd-text" data-user-content>{r.text}</p><span className="vd-dim">{r.source} · {agoText(r.ago)}</span></li>)}
            </ul>
          </Part>
        )}
        <Part title="Как получилась польза">
          <ul className="vd-calc">
            <li><span>Спрос</span><b>{num(s.demand)}</b><i>× {num(w * 100)}%</i></li>
            <li><span>Ценность</span><b>{num(s.worth)}</b><i>× {num((1 - w) * 100)}%</i></li>
            <li><span>Уверенность</span><b>{confidenceName(h.confidence)}</b><i>{h.confidence == null ? 'как низкая' : `× ${h.confidence}%`}</i></li>
            <li data-total><span>Ожидаемая польза</span><b>{num(s.benefit, 1)}</b><i>из 100</i></li>
            <li data-total><span>Польза в день</span><b>{num(s.perDay, 1)}</b><i>÷ {days(h.days)}</i></li>
          </ul>
        </Part>
        {h.risk && <Part title="Главный риск"><p className="vd-text">{h.risk}</p></Part>}
        <Button variant="ghost" size="sm" label="Убрать гипотезу из списка" icon={<Icon name="Trash01" size={20} />} onClick={() => setRemoving(true)} />
      </Stack>
      <AlertDialog open={removing} onOpenChange={setRemoving} title="Убрать гипотезу?" description={`«${h.name}» исчезнет из списка и плана`} confirmLabel="Убрать" cancelLabel="Отмена" destructive onConfirm={() => { store.removeHypothesis(h.id); setRemoving(false); toast({ message: `Убрано: ${h.name}` }); close(); }} />
    </Drawer>
  );
}
