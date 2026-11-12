import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Form, FormRow } from '../../../src/components/Form.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { useStore } from './store.jsx';
import { confidenceLevel, similarTo } from './core.js';
import { LevelChips } from './level-chips.jsx';

/** A new hypothesis: the name and the cost are enough; the assumptions stay "not rated" until the team makes them. */
export const EMPTY = { name: '', days: 2, requests: '', value: null, confidence: null };
export function AddDialog({ onClose, onAdded, initial }) {
  const store = useStore();
  const [v, setV] = useState({ ...EMPTY, ...initial });
  const set = (c) => setV((x) => ({ ...x, ...c }));
  const twin = similarTo(v.name, store.hyps);
  const close = () => onClose();
  const submit = () => {
    const id = store.addHypothesis({ name: v.name.trim(), days: Number(v.days), requests: v.requests == null || v.requests === '' ? null : Number(v.requests), value: v.value, confidence: v.confidence });
    onAdded(id, v.name.trim(), v.value == null || v.confidence == null, v.requests);
  };
  return (
    <Dialog open onOpenChange={(o) => !o && close()} title="Новая гипотеза" primaryAction={<Button variant="primary" type="submit" form="vd-add" label="Добавить" />}>
      <Form id="vd-add" onSubmit={submit}>
        <TextInput label="Название" value={v.name} onChange={(e) => set({ name: e.target.value })} validate={(t) => (t.trim() ? null : 'Назовите гипотезу')} status={twin ? 'warning' : undefined} caption={twin ? `Похоже на «${twin.name}», она уже в списке` : undefined} data-test-id="add-name" />
        <FormRow>
          <NumberInput label="Срок, дней" min={0.5} step={0.5} value={v.days} onValueChange={(n) => set({ days: n === '' ? '' : n })} validate={(n) => (Number(n) > 0 ? null : 'Нужен срок больше нуля')} data-test-id="add-days" />
          <NumberInput label="Запросов за месяц" min={0} step={1} value={v.requests} onValueChange={(n) => set({ requests: n })} data-test-id="add-requests" />
        </FormRow>
        <LevelChips title="Ценность для пользователя" level={v.value} onLevel={(n) => set({ value: n })} data-test-id="add-value" />
        <LevelChips title="Уверенность" level={v.confidence == null ? null : confidenceLevel(v.confidence)} onLevel={(n) => set({ confidence: n == null ? null : n * 20 })} data-test-id="add-confidence" />
      </Form>
    </Dialog>
  );
}

