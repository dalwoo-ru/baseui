import { Fragment } from '../react.js';
import { SelectInput } from '../components/SelectInput.jsx';
import { SearchSm } from './_ui.jsx';
import { meta, playground, example } from './_helpers.jsx';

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
  title: 'Components/Select Input',
  component: SelectInput,
  description:
    'A field, or any element, that opens a list of options: the Base UI Select in the shared field shell. Single and multiple selection, validation, keyboard navigation',
  args: { label: 'Team', labelPlacement: 'inside', options: OPTIONS, disabled: false },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    labelPlacement: { control: 'inline-radio', options: ['inside', 'outside', 'inline', 'none'] },
    loading: { control: 'boolean' },
    caption: { control: 'text' },
    status: { control: 'inline-radio', options: ['none', 'error', 'warning', 'success'], mapping: { none: undefined } },
    disabled: { control: 'boolean' },
    options: { control: false },
    mobileDialogProps: { control: false },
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
  'Empty, filled, multiple, disabled and validation. A single value has no outline; a multiple selection has the selected outline',
  () => (
    <>
      <SelectInput label="Team" options={OPTIONS} />
      <SelectInput label="Team" options={OPTIONS} defaultValue="design" />
      <SelectInput multiple selectAll label="Team" options={OPTIONS} defaultValue={['design', 'engineering']} />
      <SelectInput label="Team" options={OPTIONS} disabled />
      <SelectInput label="Team" options={OPTIONS} defaultValue="design" status="error" caption="Choose a team" />
      <SelectInput label="Team" options={OPTIONS} defaultValue="design" status="warning" caption="Check your choice" />
      <SelectInput label="Team" options={OPTIONS} defaultValue="design" status="success" caption="Team is available" />
    </>
  ),
  `<SelectInput label="Team" options={options} status="error" caption="Choose a team" />`,
  'var(--bui-spacing-3)',
);
export const IconAndLoading = story(
  'Icon and Loading',
  'startIcon, loading, prefix and suffix: the chrome shared with the Text Input.',
  () => (
    <>
      <SelectInput label="Team" options={OPTIONS} startIcon={<SearchSm size={24} />} />
      <SelectInput label="Team" options={OPTIONS} startIcon={<SearchSm size={24} />} defaultValue="design" />
      <SelectInput label="Team" options={OPTIONS} loading />
      <SelectInput label="Amount" options={OPTIONS} prefix="$" suffix="₽" defaultValue="design" />
    </>
  ),
  `<SelectInput label="Team" options={options} startIcon={<SearchSm />} />`,
  12,
);
export const Multiple = story(
  'Multiple',
  'Selecting several values',
  () => <SelectInput multiple selectAll label="Teams" options={OPTIONS} defaultValue={['design', 'engineering']} />,
  `<SelectInput multiple selectAll label="Teams" options={options} />`,
);
export const LabelAndPlaceholder = story(
  'Label and Placeholder',
  'The label is inside (it floats), outside (a title) or none; the placeholder says what to choose, apart from the label',
  () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)' }}>
      <SelectInput label="Team" placeholder="Choose a team" options={OPTIONS} />
      <SelectInput label="Team" labelPlacement="outside" placeholder="Choose a team" options={OPTIONS} />
      <SelectInput label="Team" labelPlacement="none" placeholder="Choose a team" options={OPTIONS} />
    </div>
  ),
  `<SelectInput label="Team" placeholder="Choose a team" options={options} />
<SelectInput label="Team" labelPlacement="outside" placeholder="Choose a team" options={options} />
<SelectInput label="Team" labelPlacement="none" placeholder="Choose a team" options={options} />`,
);
export const Opened = story(
  'Opened',
  'The menu is open right away',
  () => <SelectInput label="Team" options={OPTIONS} defaultOpen />,
  `<SelectInput label="Team" options={options} defaultOpen />`,
);
export const MobileSheet = story(
  'Mobile Sheet',
  'On viewports below 768px the dropdown is replaced by a bottom sheet',
  () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-3)' }}>
      <SelectInput label="Team" options={OPTIONS} />
      <SelectInput multiple label="Teams" options={OPTIONS} defaultValue={['design']} />
    </div>
  ),
  `<SelectInput label="Team" options={options} />`,
);
export const __namedExportsOrder = ['Playground', 'States', 'IconAndLoading', 'Multiple', 'LabelAndPlaceholder', 'Opened', 'MobileSheet'];
