import { NumberInput } from '../components/NumberInput.jsx';
import { meta, playground, example, W } from './_helpers.jsx';

export default meta({
  title: 'Components/Number Input',
  component: NumberInput,
  args: { label: 'Quantity', defaultValue: 1, min: 0, max: 10, step: 1 },
  argTypes: { label: { control: 'text' }, min: { control: 'number' }, max: { control: 'number' }, step: { control: 'number' } },
});
export const Playground = {
  ...playground({ source: `<NumberInput label="Quantity" defaultValue={1} min={0} max={10} />` }),
  render: (args) => W(240, <NumberInput {...args} />),
};
export const Format = example({
  name: 'Format',
  description: 'With `format` (the options of `Intl.NumberFormat`) the number is written for a person while the field is out of focus, and is the plain number while it is edited. Shift with an arrow is a large step, Alt a small one',
  render: () => W(360, <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)' }}>
    <NumberInput label="Price" defaultValue={1200} step={50} format={{ style: 'currency', currency: 'USD' }} locale="en-US" />
    <NumberInput label="Weight" defaultValue={2.5} step={0.5} format={{ style: 'unit', unit: 'kilogram' }} locale="en-US" />
  </div>),
  source: `<NumberInput label="Price" step={50} format={{ style: 'currency', currency: 'USD' }} />`,
});
export const __namedExportsOrder = ['Playground', 'Format'];
