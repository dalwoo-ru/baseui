import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Form } from '../../../src/components/Form.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { TextAreaInput } from '../../../src/components/TextAreaInput.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Banner } from '../../../src/components/Banner.jsx';
import { useStore } from './store.jsx';
import { useOverlays } from './overlays.jsx';
import { confidenceLevel, similarTo } from './core.js';
import { LevelChips, DaysChips, Reveal } from './level-chips.jsx';
import { EmojiPicker, withEmoji } from './emoji.jsx';

export const EMPTY = { emoji: null, name: '', what: '', days: null, value: null, confidence: null, why: '', sure: '', daysWhy: '' };

/** The fields of a new hypothesis: the name (filled from the requests when it comes from them), the value, the confidence and the complexity, each with a reason if the team wants to give one. */
export function NewHypothesisFields({ v, set, selfId, twinAction }) {
  const store = useStore();
  const twin = similarTo(v.name, store.hyps.filter((h) => h.id !== selfId));
  // every comment is a field that grows from one row to five
  const note = (label, key, id) => <TextAreaInput label={label} minRows={1} maxRows={5} value={v[key]} onChange={(e) => set({ [key]: e.target.value })} data-test-id={id} />;
  return (
    <>
      {twin && (
        <Reveal>
          <Banner status="info" title="Похоже на уже имеющуюся гипотезу" data-test-id="add-twin">
            <Stack relation="related">
              <span data-user-content>{withEmoji(twin.emoji, twin.name)}</span>
              {twinAction && <span className="vd-hug"><Button variant="secondary" size="sm" className="vd-onbanner" label={twinAction.label} onClick={() => twinAction.run(twin)} data-test-id="add-twin-action" /></span>}
            </Stack>
          </Banner>
        </Reveal>
      )}
      <Stack relation="related">
        <div className="vd-namerow">
          <EmojiPicker value={v.emoji} onChange={(e) => set({ emoji: e })} data-test-id="add-emoji" />
          <TextInput label="Название" value={v.name} onChange={(e) => set({ name: e.target.value })} validate={(t) => (t.trim() ? null : 'Назовите гипотезу')} data-test-id="add-name" />
        </div>
        {note('Описание', 'what', 'add-what')}
      </Stack>
      <Stack relation="related">
        <LevelChips title="Ценность для пользователя" level={v.value} onLevel={(n) => set({ value: n })} data-test-id="add-value" />
        {v.value != null && <Reveal>{note('Почему такая ценность', 'why', 'add-why')}</Reveal>}
      </Stack>
      <Stack relation="related">
        <LevelChips title="Уверенность" level={v.confidence == null ? null : confidenceLevel(v.confidence)} onLevel={(n) => set({ confidence: n == null ? null : n * 25 })} data-test-id="add-confidence" />
        {v.confidence != null && <Reveal>{note('Почему такая уверенность', 'sure', 'add-sure')}</Reveal>}
      </Stack>
      <Stack relation="related">
        <DaysChips title="Сложность, дней разработки" value={v.days} onValue={(n) => set({ days: n })} data-test-id="add-days" />
        {v.days != null && <Reveal>{note('Почему такая сложность', 'daysWhy', 'add-days-why')}</Reveal>}
      </Stack>
    </>
  );
}

/** What a new hypothesis is saved with. */
export const toHypothesis = (v) => ({
  emoji: v.emoji || null, name: v.name.trim(), what: v.what.trim(), days: v.days > 0 ? Number(v.days) : null,
  value: v.value, confidence: v.confidence, why: v.why.trim(), sure: v.sure.trim(), daysWhy: v.daysWhy.trim(),
});

/** A new hypothesis in a dialog. */
export function AddDialog({ onClose, onAdded, initial }) {
  const store = useStore();
  const overlays = useOverlays();
  const [v, setV] = useState({ ...EMPTY, ...initial });
  const set = (c) => setV((x) => ({ ...x, ...c }));
  const submit = () => {
    const id = store.addHypothesis(toHypothesis(v));
    onAdded(id, v.name.trim(), v.value == null || v.confidence == null || !(v.days > 0));
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Новая гипотеза" primaryAction={<Button variant="primary" type="submit" form="vd-add" label="Добавить" />}>
      <Form id="vd-add" onSubmit={submit}>
        <NewHypothesisFields v={v} set={set} twinAction={{ label: 'Открыть её', run: (t) => { onClose(); overlays.open('hyp', t.id); } }} />
      </Form>
    </Dialog>
  );
}
