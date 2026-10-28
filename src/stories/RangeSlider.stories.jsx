import { RangeSlider } from '../components/Slider.jsx';
import { meta, playground, example, W } from './_helpers.jsx';

export default meta({
  title: 'Components/Range Slider',
  component: RangeSlider,
  args: { defaultValue: [20, 70], min: 0, max: 100, step: 5, label: 'Price', showValue: true, disabled: false },
  argTypes: {
    label: { control: 'text' },
    step: { control: 'inline-radio', options: [1, 5, 10] },
    showValue: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
});
export const Playground = {
  ...playground({ source: `<RangeSlider label="Price" defaultValue={[20, 70]} step={5} showValue />` }),
  render: (args) => W(360, <RangeSlider {...args} />),
};
export const MinimumGap = example({
  name: 'Minimum Gap',
  render: () => W(360, <RangeSlider label="Dates" defaultValue={[10, 40]} minStepsBetweenValues={10} showValue />),
  source: `<RangeSlider label="Dates" defaultValue={[10, 40]} minStepsBetweenValues={10} showValue />`,
});
export const Disabled = example({
  name: 'Disabled',
  render: () => W(360, <RangeSlider label="Price" defaultValue={[30, 60]} disabled showValue />),
  source: `<RangeSlider label="Price" defaultValue={[30, 60]} disabled />`,
});
export const __namedExportsOrder = ['Playground', 'MinimumGap', 'Disabled'];
