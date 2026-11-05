import { Accordion } from '../components/Accordion.jsx';
import { meta, playground, example, W } from './_helpers.jsx';

const items = [
  { value: 'a', title: 'How do I request a refund?', content: 'Open the order and choose “Return”. Money is back within 3 days' },
  { value: 'b', title: 'How do I change my password?', content: 'Settings → Security → Change password' },
  { value: 'c', title: 'Unavailable section', content: '—', disabled: true },
];
export default meta({
  title: 'Components/Accordion',
  component: Accordion,
  args: { multiple: false, items, defaultValue: ['a'] },
  argTypes: { multiple: { control: 'boolean' } },
});
export const Playground = { ...playground({ source: '{}' }), render: (args) => W(480, <Accordion key={String(args.multiple)} {...args} />) };
export const Multiple = example({
  name: 'Multiple',
  render: () => W(480, <Accordion multiple defaultValue={['a', 'b']} items={items} />),
  source: `<Accordion multiple defaultValue={['a', 'b']} items={items} />`,
});
export const Single = example({
  name: 'Single section',
  render: () => W(480, <Accordion title="Shipping details">Orders ship within 2 business days. Tracking is sent by email</Accordion>),
  source: `<Accordion title="Shipping details">Orders ship within 2 business days. Tracking is sent by email</Accordion>`,
});
export const __namedExportsOrder = ['Playground', 'Multiple', 'Single'];
