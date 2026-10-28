import { Stack, HStack, VStack } from '../components/Layout.jsx';
import { meta, playground, example, Box } from './_helpers.jsx';

export default meta({
  title: 'Components/Stack',
  component: Stack,
  args: { direction: 'column', gap: 12, align: undefined, justify: undefined, wrap: false },
  argTypes: {
    direction: { control: 'inline-radio', options: ['row', 'column'] },
    gap: { control: 'inline-radio', options: [0, 4, 8, 12, 16, 24, 32] },
    align: { control: 'inline-radio', options: [undefined, 'start', 'center', 'end', 'stretch'] },
    justify: { control: 'inline-radio', options: [undefined, 'start', 'center', 'end', 'between'] },
    wrap: { control: 'boolean' },
  },
});
const items = ['One', 'Two', 'Three'].map((t) => <Box key={t}>{t}</Box>);
export const Playground = {
  ...playground({ source: '{}' }),
  render: (args) => (
    <div style={{ width: 420, maxWidth: '100%' }}>
      <Stack {...args}>{items}</Stack>
    </div>
  ),
};
export const HorizontalStack = example({
  name: 'H Stack',
  render: () => <HStack gap={12}>{items}</HStack>,
  source: `<HStack gap={12}>…</HStack>`,
});
export const VerticalStack = example({
  name: 'V Stack',
  render: () => (
    <div style={{ width: 240 }}>
      <VStack gap={8}>{items}</VStack>
    </div>
  ),
  source: `<VStack gap={8}>…</VStack>`,
});
export const __namedExportsOrder = ['Playground', 'HorizontalStack', 'VerticalStack'];
