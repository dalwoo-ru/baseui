import { SegmentedControl } from '../components/SegmentedControl.jsx';
import { meta, playground, example } from './_helpers.jsx';
import { Menu01, Grid01, Map01, Table } from './_ui.jsx';

const items = [
  { value: 'list', label: 'List', icon: <Menu01 />, counter: 12 },
  { value: 'grid', label: 'Grid', icon: <Grid01 />, counter: 8 },
  { value: 'map', label: 'Map', icon: <Map01 />, badge: 'New' },
  { value: 'table', label: 'Table', icon: <Table />, disabled: true },
];
const plain = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year', disabled: true },
];
export default meta({
  title: 'Components/Segmented Control',
  component: SegmentedControl,
  args: {
    motion: 'theme',
    options: items,
    size: 'md',
    fullWidth: false,
    showIcon: true,
    shape: 'rounded',
    showLabel: true,
    showCounter: true,
    showBadge: true,
    label: 'View',
  },
  argTypes: {
    motion: { control: 'inline-radio', options: ['theme', 'off', 'basic', 'enhanced'], mapping: { theme: undefined } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    fullWidth: { control: 'boolean' },
    shape: { control: 'inline-radio', options: ['rounded', 'full'] },
    showIcon: { control: 'boolean' },
    showLabel: { control: 'boolean' },
    showCounter: { control: 'boolean' },
    showBadge: { control: 'boolean' },
    options: { control: false },
  },
});
export const Playground = { ...playground({ source: '{}' }), render: (args) => <SegmentedControl {...args} /> };
export const Item = example({
  name: 'Segmented Control Item',
  render: () => (
    <SegmentedControl
      options={[
        { value: 'list', label: 'List' },
        { value: 'grid', label: 'Grid' },
      ]}
      label="View"
    />
  ),
  source: `<SegmentedControl options={[{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }]} />`,
});
export const IconsOnly = example({
  name: 'Icons Only',
  render: () => <SegmentedControl options={items.slice(0, 3).map(({ counter, badge, ...i }) => i)} showLabel={false} label="View" defaultValue="grid" />,
  source: `<SegmentedControl showLabel={false} options={[{ value: 'list', label: 'List', icon: <Menu01 /> }, …]} />`,
});
export const CounterAndBadge = example({
  name: 'Counter and Badge',
  render: () => (
    <SegmentedControl
      options={[
        { value: 'all', label: 'All', counter: 24 },
        { value: 'open', label: 'Open', counter: 8 },
        { value: 'review', label: 'Review', badge: 'New' },
      ]}
      label="Filter"
      defaultValue="all"
    />
  ),
  source: `<SegmentedControl options={[{ value: 'all', label: 'All', counter: 24 }, { value: 'review', label: 'Review', badge: 'New' }]} />`,
});
export const FullWidth = example({
  name: 'Full Width',
  render: () => <SegmentedControl options={plain} fullWidth label="Range" />,
  source: `<SegmentedControl fullWidth options={items} />`,
});
export const OutsideLabel = example({
  name: 'Outside Label',
  description: 'The label is a semi-bold title above the control, as the title of a group of radios, checkboxes or tags',
  render: () => <SegmentedControl label="Difficulty" labelPlacement="outside" options={[{ value: 'normal', label: 'Normal' }, { value: 'heroic', label: 'Heroic' }, { value: 'mythic', label: 'Mythic' }]} defaultValue="heroic" />,
  source: `<SegmentedControl label="Difficulty" labelPlacement="outside" options={items} />`,
});
export const __namedExportsOrder = ['Playground', 'Item', 'IconsOnly', 'CounterAndBadge', 'FullWidth', 'OutsideLabel'];
