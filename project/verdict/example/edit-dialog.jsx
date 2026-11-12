import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { AlertDialog } from '../../../src/components/AlertDialog.jsx';
import { Form } from '../../../src/components/Form.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { useStore } from './store.jsx';
import { NewHypothesisFields, toHypothesis } from './add-dialog.jsx';

/** Editing a hypothesis is its own flow: the card shows it, this dialog changes it, with the removal and the way back to the first assumptions. */
export function EditDialog({ h, onClose, onRemoved }) {
  const store = useStore();
  const { toast } = useToast();
  const [v, setV] = useState({ emoji: h.emoji || null, name: h.name, what: h.what || '', days: h.days, value: h.value, confidence: h.confidence, why: h.why || '', sure: h.sure || '', daysWhy: h.daysWhy || '' });
  const [removing, setRemoving] = useState(false);
  const set = (c) => setV((x) => ({ ...x, ...c }));
  const submit = () => {
    store.setAssumption(h.id, toHypothesis(v));
    toast({ message: 'Сохранено', status: 'success' });
    onClose();
  };
  return (
    <>
      <Dialog
        open onOpenChange={(o) => !o && onClose()} title="Редактирование"
        primaryAction={<Button variant="primary" type="submit" form="vd-edit" label="Сохранить" data-test-id="edit-save" />}
        secondaryAction={<Button variant="secondary" label="Убрать гипотезу" icon={<Icon name="Trash01" size={20} />} onClick={() => setRemoving(true)} data-test-id="edit-remove" />}
      >
        <Form id="vd-edit" onSubmit={submit}>
          <Stack relation="group">
            <NewHypothesisFields v={v} set={set} selfId={h.id} />
          </Stack>
        </Form>
      </Dialog>
      <AlertDialog open={removing} onOpenChange={setRemoving} title="Убрать гипотезу?" description={`«${h.name}» исчезнет из списка и плана`} confirmLabel="Убрать" cancelLabel="Отмена" destructive onConfirm={() => { store.removeHypothesis(h.id); setRemoving(false); onClose(); onRemoved(); toast({ message: 'Гипотеза убрана', status: 'success' }); }} />
    </>
  );
}
