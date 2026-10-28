import { Tabs, TabList, Tab, TabPanel } from '../components/Tabs.jsx';
import { meta, playground, example } from './_helpers.jsx';
import { Filled } from './_ui.jsx';
const { Menu01, Grid01, Bell01, Settings02 } = Filled;

const items = [
  { value: 'overview', label: 'Overview', icon: <Grid01 />, counter: 12 },
  { value: 'activity', label: 'Activity', icon: <Bell01 />, badge: 'New' },
  { value: 'settings', label: 'Settings', icon: <Settings02 /> },
  { value: 'billing', label: 'Billing', icon: <Menu01 />, disabled: true, badge: 9 },
];
// The settings are those of the tab row, so its props are listed with Tabs on this page.
Object.assign(/** @type {any} */ (Tabs).__docgenInfo.props, /** @type {any} */ (TabList).__docgenInfo.props);
export default meta({
  title: 'Components/Tabs',
  component: Tabs,
  args: { motion: 'theme', defaultValue: 'overview', size: 'md', fullWidth: false, showIcon: true, showCounter: true, showBadge: true },
  argTypes: {
    motion: { control: 'inline-radio', options: ['theme', 'off', 'basic', 'enhanced'], mapping: { theme: undefined } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    fullWidth: { control: 'boolean' },
    showIcon: { control: 'boolean' },
    showCounter: { control: 'boolean' },
    showBadge: { control: 'boolean' },
    defaultValue: { control: false },
  },
});
const list = (listProps) => (
  <Tabs defaultValue="overview">
    <TabList label="Project sections" {...listProps}>
      {items.map(({ label, ...t }) => (
        <Tab key={t.value} {...t}>
          {label}
        </Tab>
      ))}
    </TabList>
    <TabPanel value="overview">General project information.</TabPanel>
    <TabPanel value="activity">Recent activity.</TabPanel>
    <TabPanel value="settings">Project settings.</TabPanel>
  </Tabs>
);
export const Playground = {
  ...playground({
    source: `<Tabs defaultValue="overview">
  <TabList label="Project sections">
    <Tab value="overview" icon={<Grid01 />} counter={12}>Overview</Tab>
    <Tab value="activity" badge="New">Activity</Tab>
  </TabList>
  <TabPanel value="overview">…</TabPanel>
  <TabPanel value="activity">…</TabPanel>
</Tabs>`,
  }),
  render: ({ defaultValue, ...args }) => list(args),
};
export const FullWidth = example({
  name: 'Full Width',
  render: () => <div style={{ width: 720, maxWidth: '100%' }}>{list({ fullWidth: true })}</div>,
  source: `<TabList fullWidth>…</TabList>`,
});
export const Sizes = example({
  name: 'Sizes',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 640, maxWidth: '100%' }}>
      {['xl', 'lg', 'md', 'sm'].map((size) => list({ size }))}
    </div>
  ),
  source: `<TabList size="xl">…</TabList>  // xl | lg | md | sm`,
});
export const Slide = example({
  name: 'Slide',
  render: () => <div style={{ width: 300, maxWidth: '100%' }}>{list({})}</div>,
  source: `// A row wider than its container scrolls; slide buttons appear at the edges`,
});
export const SingleTab = example({
  name: 'Tab',
  render: () => (
    <Tabs defaultValue="a">
      <TabList label="Demo">
        <Tab value="a">First</Tab>
        <Tab value="b">Second</Tab>
      </TabList>
      <TabPanel value="a">First panel</TabPanel>
      <TabPanel value="b">Second panel</TabPanel>
    </Tabs>
  ),
  source: `<Tab value="a">First</Tab>
<TabPanel value="a">First panel</TabPanel>`,
});
export const __namedExportsOrder = ['Playground', 'FullWidth', 'Sizes', 'Slide', 'SingleTab'];
