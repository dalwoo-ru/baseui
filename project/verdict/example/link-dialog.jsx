import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Form } from '../../../src/components/Form.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { useStore } from './store.jsx';
import { plural } from './core.js';
import { EMPTY, NewHypothesisFields, toHypothesis } from './add-dialog.jsx';
import { withEmoji } from './emoji.jsx';

const MODES = [{ value: 'create', label: 'Новая' }, { value: 'attach', label: 'Существующая' }];

/**
 * One way in for requests to a hypothesis, from a topic or from one request: attach them to a hypothesis (the one the topic fits is already chosen)
 * or create a new one (its name and its number of requests are filled in).
 */
export function LinkDialog({ requests, topic, name, onClose, onDone }) {
  const store = useStore();
  const fit = topic?.hypothesis && store.byId(topic.hypothesis) ? topic.hypothesis : null;
  const [mode, setMode] = useState(fit ? 'attach' : 'create');
  const [hid, setHid] = useState(fit || store.hyps[0]?.id);
  const [v, setV] = useState({ ...EMPTY, name, emoji: topic?.emoji || null });
  const set = (c) => setV((x) => ({ ...x, ...c }));
  const options = [...store.hyps].sort((a, b) => Number(b.id === fit) - Number(a.id === fit)).map((h) => ({ value: h.id, label: withEmoji(h.emoji, h.name), details: h.id === fit ? 'Подходит по теме' : undefined }));
  const ids = requests.map((r) => r.id);
  const submit = () => {
    if (mode === 'attach') {
      store.attachRequests(ids, hid, { count: true });
      onDone({ id: hid, name: store.byId(hid).name, attached: true, unrated: false });
    } else {
      const id = store.addHypothesis(toHypothesis(v));
      store.attachRequests(ids, id);
      onDone({ id, name: v.name.trim(), attached: false, unrated: v.value == null || v.confidence == null });
    }
  };
  const subtitle = plural(requests.length, 'запрос', 'запроса', 'запросов');
  return (
    <Dialog
      open onOpenChange={(o) => !o && onClose()} title="Прикрепить к гипотезе" subtitle={subtitle}
      primaryAction={<Button variant="primary" type="submit" form="vd-link" label={mode === 'attach' ? 'Прикрепить' : 'Создать и прикрепить'} data-test-id="link-submit" />}
    >
      <Form id="vd-link" onSubmit={submit}>
        <Stack relation="group">
          <SegmentedControl label="Что сделать" showLabel={false} fullWidth size="sm" options={MODES} value={mode} onValueChange={setMode} />
          {mode === 'attach'
            ? <SelectInput label="Гипотеза" options={options} value={hid} onValueChange={setHid} data-test-id="link-hypothesis" />
            : <NewHypothesisFields v={v} set={set} twinAction={{ label: 'Привязать к ней', run: (t) => { setHid(t.id); setMode('attach'); } }} />}
        </Stack>
      </Form>
    </Dialog>
  );
}
