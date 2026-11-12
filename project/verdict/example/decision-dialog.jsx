import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Form } from '../../../src/components/Form.jsx';
import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { TextAreaInput } from '../../../src/components/TextAreaInput.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { useStore } from './store.jsx';
import { withEmoji } from './emoji.jsx';
import { VERDICT_OPTIONS } from './core.js';

/** What the team decides about a hypothesis: do it, do not, wait for more signals, put it off; with the reason, if there is one. */
export function DecisionDialog({ h, onClose }) {
  const store = useStore();
  const { toast } = useToast();
  const [decision, setDecision] = useState(h.verdict?.decision || null);
  const [note, setNote] = useState(h.verdict?.note || '');
  const submit = () => {
    if (!decision) return;
    store.decide(h.id, decision, note.trim());
    toast({ message: 'Решение записано', status: 'success' });
    onClose();
  };
  return (
    <Dialog
      open onOpenChange={(o) => !o && onClose()} title="Решение" subtitle={withEmoji(h.emoji, h.name)}
      primaryAction={<Button variant="primary" type="submit" form="vd-decide" label="Записать" disabled={!decision} data-test-id="decision-save" />}
      secondaryAction={h.verdict ? <Button variant="secondary" label="Снять решение" onClick={() => { store.clearDecision(h.id); onClose(); }} data-test-id="decision-clear" /> : undefined}
    >
      <Form id="vd-decide" onSubmit={submit}>
        <Stack relation="group">
          <TokenGroup size="sm" aria-label="Решение" options={VERDICT_OPTIONS} value={decision ? [decision] : []} onValueChange={(v) => setDecision(v.length ? v[v.length - 1] : null)} data-test-id="decision-options" />
          <TextAreaInput label="Почему" minRows={1} maxRows={5} value={note} onChange={(e) => setNote(e.target.value)} data-test-id="decision-note" />
        </Stack>
      </Form>
    </Dialog>
  );
}
