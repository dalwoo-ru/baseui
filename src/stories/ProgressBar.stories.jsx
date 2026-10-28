import { ProgressBar } from '../components/ProgressBar.jsx';
import { meta, playground, example, Stack, W } from './_helpers.jsx';

export default meta({
  title: 'Components/Progress Bar',
  component: ProgressBar,
  args: { value: 60, size: 'md', label: 'Uploading', showValue: true },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 5 } },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    label: { control: 'text' },
    showValue: { control: 'boolean' },
  },
});
export const Playground = { ...playground({ source: '{}' }), render: (args) => W(360, <ProgressBar {...args} />) };
export const Indeterminate = example({
  name: 'Indeterminate',
  render: () => (
    <Stack width={360}>
      <ProgressBar label="Processing…" />
      <ProgressBar size="sm" />
    </Stack>
  ),
  source: `<ProgressBar label="Processing…" />`,
});
export const __namedExportsOrder = ['Playground', 'Indeterminate'];
