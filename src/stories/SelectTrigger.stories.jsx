import { useState } from '../react.js';
import { Select } from '../components/Select.jsx';
import { Modal } from '../components/Modal.jsx';
import { Button, IconButton } from '../components/Button.jsx';
import { meta, example, Row } from './_helpers.jsx';
import { Settings02 } from './_ui.jsx';

const options = [
  { value: 'name', label: 'Name' },
  { value: 'date', label: 'Date' },
  { value: 'size', label: 'Size' },
];
const labelOf = (v) => (options.find((o) => o.value === v) || {}).label;

export default meta({ title: 'Components/Selector Trigger', component: Select, args: {}, argTypes: {}, description: 'The list can open from any element' });

function IconDemo() {
  const [v, setV] = useState('name');
  return (
    <Row>
      <Select
        trigger={<IconButton variant="ghost" label="Sort by" icon={<Settings02 />} />}
        options={options}
        value={v}
        onValueChange={setV}
        aria-label="Sort by"
      />
      <span>{`Sorted by ${labelOf(v)}`}</span>
    </Row>
  );
}
function ButtonDemo() {
  const [v, setV] = useState('date');
  return <Select trigger={<Button variant="secondary">{`Sort: ${labelOf(v)}`}</Button>} options={options} value={v} onValueChange={setV} />;
}
function TextDemo() {
  const [v, setV] = useState('size');
  return <Select trigger={`${labelOf(v)} ▾`} options={options} value={v} onValueChange={setV} />;
}
function DialogDemo() {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [v, setV] = useState('name');
  return (
    <div>
      <Button onClick={() => setA(true)}>Open dialog</Button>
      <Modal
        open={a}
        onOpenChange={setA}
        title="Sort and filter"
        primaryAction={<Button onClick={() => setA(false)}>Done</Button>}
        secondaryAction={
          <Button variant="secondary" onClick={() => setB(true)}>
            More options
          </Button>
        }
      >
        <div style={{ display: 'grid', gap: 12, paddingTop: 8 }}>
          <Select label="Sort by" options={options} value={v} onValueChange={setV} />
        </div>
      </Modal>
      <Modal open={b} onOpenChange={setB} title="More options" primaryAction={<Button onClick={() => setB(false)}>Close</Button>}>
              Dialogs stack: Escape or Close dismisses this one first
            </Modal>
    </div>
  );
}
export const IconTrigger = example({
  name: 'Icon Trigger',
  render: () => <IconDemo />,
  source: `<Select trigger={<IconButton label="Sort by" icon={<Settings02 />} />} options={options} value={v} onValueChange={setV} />`,
});
export const ButtonTrigger = example({
  name: 'Button Trigger',
  render: () => <ButtonDemo />,
  source: `<Select trigger={<Button variant="secondary">Sort: Date</Button>} options={options} value={v} onValueChange={setV} />`,
});
export const TextTrigger = example({
  name: 'Text Trigger',
  render: () => <TextDemo />,
  source: `<Select trigger="Size ▾" options={options} value={v} onValueChange={setV} />`,
});
export const InDialog = example({
  name: 'In a Dialog',
  render: () => <DialogDemo />,
  source: `<Modal open={open} …><Select label="Sort by" options={options} /></Modal>  // the list opens above the dialog`,
});
export const __namedExportsOrder = ['IconTrigger', 'ButtonTrigger', 'TextTrigger', 'InDialog'];
