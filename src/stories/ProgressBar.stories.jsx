import { ProgressBar, PROGRESS_STATUSES } from '../components/ProgressBar.jsx';
import { meta, playground, example, Stack, W } from './_helpers.jsx';

export default meta({
  title: 'Components/Progress Bar',
  component: ProgressBar,
  args: { value: 60, size: 'md', status: 'neutral', sections: 1, label: 'Uploading', showValue: true },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 5 } },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    status: { control: 'select', options: PROGRESS_STATUSES },
    sections: { control: 'inline-radio', options: [1, 2, 3, 4, 5, 6, 7, 8] },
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
export const Statuses = example({
  name: 'Statuses',
  render: () => (
    <Stack width={360} gap="var(--bui-spacing-3)">
      {PROGRESS_STATUSES.map((c) => (
        <ProgressBar key={c} status={c} value={65} label={c} showValue />
      ))}
    </Stack>
  ),
  source: `<ProgressBar status="success" value={65} />`,
});
export const Sections = example({
  name: 'Sections',
  render: () => (
    <Stack width={360} gap="var(--bui-spacing-4)">
      <ProgressBar sections={3} value={50} label="Step 2 of 3" status="accent" />
      <ProgressBar sections={5} value={70} label="Password strength" status="success" />
      <ProgressBar sections={8} value={37} size="sm" label="Eight sections" />
    </Stack>
  ),
  source: `<ProgressBar sections={5} value={70} status="success" />`,
});
export const Format = example({
  name: 'Format',
  description: 'A scale of its own (`min`, `max`) and the value written with `format`; `getAriaValueText` says it in full for a screen reader',
  render: () => W(360, <ProgressBar label="Storage" showValue value={3} max={12} format={{ style: 'unit', unit: 'gigabyte' }} locale="en-US" getAriaValueText={(text) => `${text} of 12 GB used`} />),
  source: `<ProgressBar label="Storage" showValue value={3} max={12} format={{ style: 'unit', unit: 'gigabyte' }} />`,
});
export const __namedExportsOrder = ['Playground', 'Indeterminate', 'Statuses', 'Sections', 'Format'];
