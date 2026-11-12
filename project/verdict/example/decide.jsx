import { useState } from '../../../src/react.js';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { Banner } from '../../../src/components/Banner.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Token } from '../../../src/components/Token.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { TextAreaInput } from '../../../src/components/TextAreaInput.jsx';
import { DateInput } from '../../../src/components/Calendar.jsx';
import { Form, FormSection } from '../../../src/components/Form.jsx';
import { Stack, Group } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { CapacityBar } from '../components/capacitybar.jsx';
import { go } from './util.js';
import { useStore } from './store.jsx';
import { days, num, titleOf, reasonNotChosen, round, stabilityWord } from './core.js';

const iso = (d) => d.toISOString().slice(0, 10);
const inDays = (n) => iso(new Date(Date.now() + n * 864e5));

/** Sentences the team can put into the reason with one press, made from the plan itself. */
function quickReasons(store) {
  const plan = store.plan.map((id) => store.byId(id)).filter(Boolean);
  const out = [];
  const topReq = store.hyps.reduce((a, b) => (b.requests > a.requests ? b : a));
  const hasTop = plan.find((h) => h.id === topReq.id);
  if (hasTop) out.push({ label: 'Самый частый запрос', text: `${hasTop.name} — самый частый запрос (${hasTop.requests} за месяц).` });
  out.push({ label: 'Укладываемся в ресурс', text: `План укладывается в ресурс: ${days(store.planTotals.days)} из ${days(store.capacity)}.` });
  out.push({ label: 'Польза и устойчивость', text: `Ожидаемая польза плана ${num(store.planTotals.benefit)}; выбор устойчив в ${Math.round(store.planStability.share * 100)}% проверок допущений.` });
  const fast = plan.filter((h) => h.days <= 2);
  if (fast.length && plan.length > 1) out.push({ label: 'Быстрые победы', text: `Берём быстрые гипотезы (${fast.map((h) => h.name).join(', ')}): результат будет в течение недели.` });
  const doubt = plan.find((h) => h.confidence < 60);
  if (doubt) out.push({ label: 'Осознанный риск', text: `${doubt.name} берём при невысокой уверенности (${Math.round(doubt.confidence)}%): это проверка гипотезы, а не ставка.` });
  return out;
}

function DecideForm() {
  const store = useStore();
  const { toast } = useToast();
  const plan = store.plan;
  const chosen = plan.map((id) => store.byId(id)).filter(Boolean);
  const rest = store.hyps.filter((h) => !plan.includes(h.id));
  const [title, setTitle] = useState(() => titleOf(plan, store.hyps));
  const [rationale, setRationale] = useState('');
  const [rejected, setRejected] = useState(() => Object.fromEntries(rest.map((h) => [h.id, reasonNotChosen(h, plan, store.hyps, store.scores, store.capacity)])));
  const [metric, setMetric] = useState('');
  const [review, setReview] = useState(() => inDays(14));
  const [risks, setRisks] = useState(() => chosen.filter((h) => h.risk).map((h) => `${h.name}: ${h.risk}.`).join('\n'));
  const over = store.planTotals.days > store.capacity + 1e-9;
  const append = (text) => setRationale((r) => (r.includes(text) ? r : `${r}${r && !/\s$/.test(r) ? ' ' : ''}${text}`));
  const submit = () => {
    if (over) { toast({ message: 'План не помещается в ресурс: уберите гипотезу или увеличьте ресурс', status: 'error' }); return; }
    const record = store.commitDecision({
      title: title.trim() || titleOf(plan, store.hyps), plan: [...plan], capacity: store.capacity, days: store.planTotals.days, benefit: round(store.planTotals.benefit, 1),
      rationale: rationale.trim(), rejected, metric: metric.trim(), review, risks: risks.trim(), snapshot: store.snapshot(), weights: store.weights, stability: round(store.planStability.share, 2),
    });
    toast({ message: 'Решение зафиксировано', status: 'success' });
    go(`/log/${record.id}`);
  };
  return (
    <Form onSubmit={submit} data-test-id="decide-form">
      <FormSection title="Что решили">
        <TextInput label="Название решения" value={title} onChange={(e) => setTitle(e.target.value)} validate={(v) => (v.trim() ? null : 'Назовите решение, чтобы его можно было найти в журнале')} />
      </FormSection>
      <FormSection title="Почему именно это">
        <TextAreaInput label="Обоснование" minRows={4} value={rationale} onChange={(e) => setRationale(e.target.value)} caption={{ normal: 'На что опираетесь и от чего отказываетесь', error: 'Опишите причину: хотя бы одно-два предложения' }} validate={(v) => (v.trim().length >= 30 ? null : 'Напишите, почему выбрали именно это: хотя бы одно-два предложения')} data-test-id="rationale" />
        <div className="vd-quick" role="group" aria-label="Быстрые причины">
          {quickReasons(store).map((q) => <Token key={q.label} size="sm" icon={<Icon name="Plus" size={16} />} onClick={() => append(q.text)}>{q.label}</Token>)}
        </div>
      </FormSection>
      {rest.length > 0 && (
        <FormSection title="Почему не остальное">
          <p className="vd-note">Подставили причину по цифрам: измените её на то, что действительно думает команда</p>
          {rest.map((h) => <TextAreaInput key={h.id} label={h.name} minRows={2} value={rejected[h.id] ?? ''} onChange={(e) => setRejected((r) => ({ ...r, [h.id]: e.target.value }))} />)}
        </FormSection>
      )}
      <FormSection title="Как поймём, что сработало">
        <TextInput label="Метрика или признак успеха" value={metric} onChange={(e) => setMetric(e.target.value)} validate={(v) => (v.trim() ? null : 'Без метрики решение нельзя будет проверить')} caption="Например: доля сессий, где человек потерял текст, упала вдвое" data-test-id="metric" />
        <DateInput label="Когда проверим" locale="ru-RU" weekStartsOn={1} value={review} onValueChange={setReview} min={iso(new Date())} validate={(v) => (v ? null : 'Назначьте дату, когда вернётесь к решению')} />
      </FormSection>
      <FormSection title="Риски и допущения">
        <TextAreaInput label="Что может пойти не так" minRows={3} value={risks} onChange={(e) => setRisks(e.target.value)} />
      </FormSection>
      <Stack relation="tight">
        <Button variant="primary" size="lg" type="submit" label="Зафиксировать решение" icon={<Icon name="Flag01" size={20} />} data-test-id="commit" />
        <Button variant="ghost" size="lg" label="Вернуться к гипотезам" onClick={() => go('/')} />
      </Stack>
    </Form>
  );
}

export function Decide() {
  const store = useStore();
  if (!store.plan.length) {
    return (
      <div className="vd-wrap vd-page">
        <Status status="neutral" icon={<Icon name="Flag01" size={28} />} title="План недели пуст" description="Сначала выберите, что берёте в работу: можно начать с рекомендации и поправить её" actionLabel="Взять рекомендацию" onAction={() => store.setPlan(store.best.ids)} />
        <p className="vd-center"><Button variant="ghost" label="К списку гипотез" onClick={() => go('/')} /></p>
      </div>
    );
  }
  const items = store.plan.map((id) => store.byId(id)).filter(Boolean);
  const over = store.planTotals.days > store.capacity + 1e-9;
  const gap = store.best.benefit - store.planTotals.benefit;
  const same = store.best.ids.length === store.plan.length && store.best.ids.every((id) => store.plan.includes(id));
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head">
        <Stack relation="tight">
          <span className="vd-eyebrow">Фиксация решения</span>
          <h1 className="vd-h2">Запишите решение, пока причины свежи</h1>
        </Stack>
      </header>
      <div className="vd-cols vd-cols--form">
        <div className="vd-col"><DecideForm key={store.plan.join()} /></div>
        <aside className="vd-side">
          <Card variant="surface" padding={5} data-test-id="decide-summary">
            <Stack relation="group">
              <span className="vd-eyebrow">План недели</span>
              <ul className="vd-plan">
                {items.map((h) => (
                  <li key={h.id}>
                    <span><b>{h.name}</b><i>{days(h.days)} · польза {num(store.scores[h.id].benefit)}</i></span>
                    <IconButton variant="ghost" size="sm" label={`Убрать ${h.name} из плана`} icon={<Icon name="XClose" size={16} />} onClick={() => store.togglePlan(h.id)} />
                  </li>
                ))}
              </ul>
              <CapacityBar capacity={store.capacity} items={items.map((h) => ({ id: h.id, name: h.name, days: h.days }))} />
              {over && <Banner status="error" title="Не помещается в ресурс">Уберите гипотезу из плана или увеличьте ресурс на странице гипотез</Banner>}
              <dl className="vd-kpis">
                <div><dt>Ожидаемая польза</dt><dd><span className="vd-num vd-num--lg">{num(store.planTotals.benefit)}</span></dd></div>
                <div><dt>Устойчивость</dt><dd><span className="vd-num vd-num--lg">{Math.round(store.planStability.share * 100)}%</span><span className="vd-kpis__note">{stabilityWord(store.planStability.share)}</span></dd></div>
              </dl>
              {!same && (
                <Banner status={gap > 0.5 ? 'warning' : 'info'} title={gap > 0.5 ? `Рекомендация даёт на ${num(gap)} больше` : 'Это не рекомендация, но не хуже её'}>
                  {gap > 0.5 ? `Лучший набор на ${days(store.capacity)}: ${store.best.ids.map((id) => store.byId(id).name).join(' + ')}.` : 'Рекомендация другая, но по пользе вы не проигрываете.'}
                  {gap > 0.5 && <> <Button variant="ghost" size="xsm" label="Заменить" onClick={() => store.setPlan(store.best.ids)} /></>}
                </Banner>
              )}
            </Stack>
          </Card>
        </aside>
      </div>
    </div>
  );
}
