import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Form, FormRow } from '../../../src/components/Form.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { useStore } from './store.jsx';
import { confidenceLevel, similarTo } from './core.js';
import { LevelChips } from './level-chips.jsx';

/** A new hypothesis: the name and the cost are enough; the assumptions stay "not rated" until the team makes them. */
export const EMPTY = { name: '', days: 2, requests: '', value: null, confidence: null, why: '', sure: '', daysWhy: '' };
/** A new hypothesis: the name (filled from the signals when it comes from a suggestion), the value, the confidence and the complexity, each with a reason if the team wants to give one. */
export function AddDialog({ onClose, onAdded, initial }) {
  const store = useStore();
  const [v, setV] = useState({ ...EMPTY, ...initial });
  const set = (c) => setV((x) => ({ ...x, ...c }));
  const twin = similarTo(v.name, store.hyps);
  const submit = () => {
    const id = store.addHypothesis({
      name: v.name.trim(), days: Number(v.days), requests: v.requests == null || v.requests === '' ? null : Number(v.requests),
      value: v.value, confidence: v.confidence, why: v.why.trim(), sure: v.sure.trim(), daysWhy: v.daysWhy.trim(),
    });
    onAdded(id, v.name.trim(), v.value == null || v.confidence == null, v.requests);
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Новая гипотеза" subtitle={`Добавит ${store.user.name}`} primaryAction={<Button variant="primary" type="submit" form="vd-add" label="Добавить" />}>
      <Form id="vd-add" onSubmit={submit}>
        <TextInput label="Название" value={v.name} onChange={(e) => set({ name: e.target.value })} validate={(t) => (t.trim() ? null : 'Назовите гипотезу')} status={twin ? 'warning' : undefined} caption={twin ? `Похоже на «${twin.name}», она уже в списке` : undefined} data-test-id="add-name" />
        <Stack relation="related">
          <LevelChips title="Ценность для пользователя" level={v.value} onLevel={(n) => set({ value: n })} data-test-id="add-value" />
          <TextInput label="Почему такая ценность, по желанию" value={v.why} onChange={(e) => set({ why: e.target.value })} data-test-id="add-why" />
        </Stack>
        <Stack relation="related">
          <LevelChips title="Уверенность" level={v.confidence == null ? null : confidenceLevel(v.confidence)} onLevel={(n) => set({ confidence: n == null ? null : n * 25 })} data-test-id="add-confidence" />
          <TextInput label="Почему такая уверенность, по желанию" value={v.sure} onChange={(e) => set({ sure: e.target.value })} data-test-id="add-sure" />
        </Stack>
        <Stack relation="related">
          <FormRow>
            <NumberInput label="Сложность, дней разработки" min={0.5} step={0.5} value={v.days} onValueChange={(n) => set({ days: n === '' ? '' : n })} validate={(n) => (Number(n) > 0 ? null : 'Нужно больше нуля дней')} data-test-id="add-days" />
            <NumberInput label="Запросов за месяц" min={0} step={1} value={v.requests} onValueChange={(n) => set({ requests: n })} data-test-id="add-requests" />
          </FormRow>
          <TextInput label="Почему такая сложность, по желанию" value={v.daysWhy} onChange={(e) => set({ daysWhy: e.target.value })} data-test-id="add-days-why" />
        </Stack>
      </Form>
    </Dialog>
  );
}
