import { Chip } from '../components/Chip.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { Heart } from './_ui.jsx';
import { meta, playground, example, Row, Stack } from './_helpers.jsx';

export default meta({
  title: 'Components/Token',
  component: Chip,
  args: { children: 'Label', size: 'md', status: 'none', action: false, disabled: false },
  argTypes: {
    children: { control: 'text' },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    status: { control: 'inline-radio', options: ['none', 'error', 'success'], mapping: { none: undefined } },
    action: { control: 'inline-radio', options: [false, true, 'press'] },
    disabled: { control: 'boolean' },
  },
});
export const Playground = playground({ source: '{}' });
export const States = example({
  name: 'States',
  description: 'Enabled, selected, disabled, disabled and selected.',
  render: () => (
    <Row>
      <Chip>Enabled</Chip>
      <Chip defaultPressed>Selected</Chip>
      <Chip disabled>Disabled</Chip>
      <Chip disabled defaultPressed>
        Disabled selected
      </Chip>
    </Row>
  ),
  source: `<Chip defaultPressed>Selected</Chip>`,
});
export const Status = example({
  name: 'Status',
  description: 'Success and error colour the fill.',
  render: () => (
    <Row>
      <Chip status="success">Success</Chip>
      <Chip status="error">Error</Chip>
    </Row>
  ),
  source: `<Chip status="success">Success</Chip>`,
});
export const Slots = example({
  name: 'Slots',
  description: 'An icon, an avatar, a counter, or no label (needs `aria-label`).',
  render: () => (
    <Stack gap="var(--baseui-spacing-12)">
      <Row>
        <Chip>Label</Chip>
        <Chip icon={<Heart />}>Label</Chip>
        <Chip avatar={<Avatar name="Maya Chen" size="sm" tooltip={false} />}>Label</Chip>
        <Chip counter={6}>Label</Chip>
        <Chip icon={<Heart />} aria-label="Add to favorites" />
      </Row>
      <Row>
        <Chip size="sm" icon={<Heart />}>
          Label
        </Chip>
        <Chip size="sm" icon={<Heart />} defaultPressed>
          Label
        </Chip>
        <Chip size="sm" avatar={<Avatar name="Maya Chen" size="xsm" tooltip={false} />}>
          Label
        </Chip>
      </Row>
    </Stack>
  ),
  source: `<Chip icon={<Heart />} counter={6}>Label</Chip>`,
});
export const Removable = example({
  name: 'Removable',
  description: '`action`: a click anywhere on the chip removes it; the cross is decorative.',
  render: () => (
    <Row>
      <Chip action actionLabel="Remove design" onAction={() => {}}>
        Design
      </Chip>
      <Chip action="press" onClick={() => {}}>
        Press
      </Chip>
    </Row>
  ),
  source: `<Chip action onAction={remove}>Design</Chip>`,
});
export const __namedExportsOrder = ['Playground', 'States', 'Status', 'Slots', 'Removable'];
