import { Fragment } from '../react.js';
import { ComboboxInput } from '../components/ComboboxInput.jsx';
import { SearchSm } from './_ui.jsx';
import { meta, playground } from './_helpers.jsx';

const OPTIONS = [
  { value: 'design', label: 'Design' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'product', label: 'Product' },
  { value: 'sales', label: 'Sales' },
  { value: 'support', label: 'Support' },
];
const width = (gap) => (Story) => (
  <div style={{ ...(gap ? { display: 'flex', flexDirection: 'column', gap } : {}), width: 360 }}>
    <Story />
  </div>
);

export default meta({
  title: 'Components/Combobox Input',
  component: ComboboxInput,
  description:
    'A field to choose from a list that you filter by typing: the Base UI Combobox in the shared field shell. The value is always one of the options (free text is the Autocomplete Input). It filters the options by label and supports single and multiple selection',
  args: { label: 'Team', labelPlacement: 'inside', options: OPTIONS, emptyText: 'Nothing found', disabled: false },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    labelPlacement: { control: 'inline-radio', options: ['inside', 'outside', 'inline', 'none'] },
    caption: { control: 'text' },
    status: { control: 'inline-radio', options: ['none', 'error', 'warning', 'success'], mapping: { none: undefined } },
    emptyText: { control: 'text' },
    disabled: { control: 'boolean' },
    mobileSearchPlaceholder: { control: 'text' },
    mobileDialogProps: { control: false },
    options: { control: false },
  },
  decorators: [width()],
});
const story = (name, text, render, source, gap) => ({
  name,
  decorators: gap ? [width(gap)] : undefined,
  render,
  parameters: { controls: { disable: true }, docs: { description: { story: text }, source: { originalSource: source } } },
});
export const Playground = playground({ source: '{}' });
export const States = story(
  'States',
  'Empty, filled, disabled and validation',
  () => (
    <>
      <ComboboxInput label="Team" options={OPTIONS} />
      <ComboboxInput label="Team" options={OPTIONS} defaultValue="design" />
      <ComboboxInput label="Team" options={OPTIONS} disabled />
      <ComboboxInput label="Team" options={OPTIONS} defaultValue="design" status="error" caption="Choose a team" />
      <ComboboxInput label="Team" options={OPTIONS} defaultValue="design" status="warning" caption="Check your choice" />
      <ComboboxInput label="Team" options={OPTIONS} defaultValue="design" status="success" caption="Team is available" />
    </>
  ),
  `<ComboboxInput label="Team" options={options} status="error" caption="Choose a team" />`,
  'var(--bui-spacing-3)',
);
export const IconAndLoading = story(
  'Icon and Loading',
  'startIcon, loading, prefix and suffix: the chrome shared with the Text Input.',
  () => (
    <>
      <ComboboxInput label="Team" options={OPTIONS} startIcon={<SearchSm size={24} />} />
      <ComboboxInput label="Team" options={OPTIONS} startIcon={<SearchSm size={24} />} defaultValue="design" />
      <ComboboxInput label="Team" options={OPTIONS} loading />
      <ComboboxInput label="Amount" options={OPTIONS} prefix="$" suffix="₽" defaultValue="design" />
    </>
  ),
  `<ComboboxInput label="Team" options={options} startIcon={<SearchSm />} />`,
  12,
);
export const Opened = story(
  'Opened',
  'The input filters the options by label',
  () => <ComboboxInput label="Team" options={OPTIONS} defaultOpen />,
  `<ComboboxInput label="Team" options={options} defaultOpen />`,
);
export const Multiple = story(
  'Multiple',
  'One, a few, a counter and many tokens',
  () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-3)' }}>
      <ComboboxInput multiple label="Teams" options={OPTIONS} defaultValue={['design']} />
      <ComboboxInput multiple label="Teams" options={OPTIONS} defaultValue={['design', 'engineering']} />
      <ComboboxInput multiple label="Teams" options={OPTIONS} multipleDisplay="counter" defaultValue={OPTIONS.map((o) => o.value)} />
      <ComboboxInput multiple label="Teams" options={OPTIONS} defaultValue={OPTIONS.map((o) => o.value)} />
    </div>
  ),
  `<ComboboxInput multiple label="Teams" options={options} multipleDisplay="counter" />`,
);
export const MobileSheet = story(
  'Mobile Sheet',
  'On viewports below 768px the search moves to a separate input inside a bottom sheet',
  () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-3)' }}>
      <ComboboxInput label="Team" options={OPTIONS} />
      <ComboboxInput multiple label="Teams" options={OPTIONS} defaultValue={['design']} />
    </div>
  ),
  `<ComboboxInput label="Team" options={options} />`,
);
export const __namedExportsOrder = ['Playground', 'States', 'IconAndLoading', 'Opened', 'Multiple', 'MobileSheet'];
