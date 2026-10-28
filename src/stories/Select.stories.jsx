import { Fragment } from '../react.js';
import { Select } from '../components/Select.jsx';
import { SearchLg } from './_ui.jsx';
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
  title: 'Components/Select',
  component: Select,
  description:
    'A field, or any element, that opens a list of options: the Base UI Select in the shared field shell. Single and multiple selection, validation, keyboard navigation.',
  args: { label: 'Team', options: OPTIONS, floatingLabel: true, disabled: false },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    floatingLabel: { control: 'boolean' },
    loading: { control: 'boolean' },
    caption: { control: 'text' },
    status: { control: 'inline-radio', options: ['none', 'error', 'warning', 'success'], mapping: { none: undefined } },
    disabled: { control: 'boolean' },
    options: { control: false },
    mobileModalProps: { control: false },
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
  'Empty, filled, multiple, disabled and validation. A single value has no outline; a multiple selection has the selected outline.',
  () => (
    <>
      <Select label="Team" options={OPTIONS} />
      <Select label="Team" options={OPTIONS} defaultValue="design" />
      <Select multiple selectAll label="Team" options={OPTIONS} defaultValue={['design', 'engineering']} />
      <Select label="Team" options={OPTIONS} disabled />
      <Select label="Team" options={OPTIONS} defaultValue="design" status="error" caption="Choose a team" />
      <Select label="Team" options={OPTIONS} defaultValue="design" status="warning" caption="Check your choice" />
      <Select label="Team" options={OPTIONS} defaultValue="design" status="success" caption="Team is available" />
    </>
  ),
  `<Select label="Team" options={options} status="error" caption="Choose a team" />`,
  'var(--baseui-spacing-12)',
);
export const IconAndLoading = story(
  'Icon and Loading',
  'startIcon, loading, prefix and suffix: the chrome shared with the Text Input.',
  () => (
    <>
      <Select label="Team" options={OPTIONS} startIcon={<SearchLg size={24} />} />
      <Select label="Team" options={OPTIONS} startIcon={<SearchLg size={24} />} defaultValue="design" />
      <Select label="Team" options={OPTIONS} loading />
      <Select label="Amount" options={OPTIONS} prefix="$" suffix="₽" defaultValue="design" />
    </>
  ),
  `<Select label="Team" options={options} startIcon={<SearchLg />} />`,
  12,
);
export const Multiple = story(
  'Multiple',
  'Selecting several values.',
  () => <Select multiple selectAll label="Teams" options={OPTIONS} defaultValue={['design', 'engineering']} />,
  `<Select multiple selectAll label="Teams" options={options} />`,
);
export const WithoutFloatingLabel = story(
  'Without Floating Label',
  'The label does not float: the selected value stays centered.',
  () => <Select label="Team" floatingLabel={false} options={OPTIONS} defaultValue="design" />,
  `<Select label="Team" floatingLabel={false} options={options} />`,
);
export const Opened = story(
  'Opened',
  'The menu is open right away.',
  () => <Select label="Team" options={OPTIONS} defaultOpen />,
  `<Select label="Team" options={options} defaultOpen />`,
);
export const MobileSheet = story(
  'Mobile Sheet',
  'On viewports up to 1200px the dropdown is replaced by a bottom sheet.',
  () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--baseui-spacing-12)' }}>
      <Select label="Team" options={OPTIONS} />
      <Select multiple label="Teams" options={OPTIONS} defaultValue={['design']} />
    </div>
  ),
  `<Select label="Team" options={options} />`,
);
export const __namedExportsOrder = ['Playground', 'States', 'IconAndLoading', 'Multiple', 'WithoutFloatingLabel', 'Opened', 'MobileSheet'];
