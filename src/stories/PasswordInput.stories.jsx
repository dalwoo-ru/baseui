import { PasswordInput } from '../components/PasswordInput.jsx';
import { meta, playground, example } from './_helpers.jsx';

const Col = ({ children }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)', maxWidth: 360 }}>{children}</div>;

export default meta({
  title: 'Components/Password Input',
  component: PasswordInput,
  args: { label: 'Password', variant: 'standard', size: 'md', labelPlacement: 'inside', status: 'normal' },
  argTypes: {
    label: { control: 'text', group: 'Label' },
    labelPlacement: { control: 'inline-radio', options: ['inside', 'outside', 'inline', 'none'] },
    status: { control: 'inline-radio', options: ['normal', 'error', 'warning', 'success'], mapping: { normal: undefined }, title: 'state', group: 'State' },
    disabled: { control: 'boolean' },
  },
});
export const Playground = playground({ source: '{}' });
export const Basic = example({
  name: 'Basic',
  description: 'The text is hidden, and a button at the end of the field shows it while the field is in focus or has a character. The selection stays where it was when the text is shown',
  render: () => (
    <Col>
      <PasswordInput />
      <PasswordInput defaultValue="secret123" />
    </Col>
  ),
  source: `<PasswordInput />
<PasswordInput autoComplete="new-password" />`,
});
export const Validation = example({
  name: 'Validation',
  description: 'The same `validate` as every field: the message of the rule that is not kept, under the field',
  render: () => (
    <Col>
      <PasswordInput label="New password" autoComplete="new-password" defaultValue="abc" validationMode="onChange" validate={(v) => (v.length < 8 ? 'At least 8 characters' : null)} />
    </Col>
  ),
  source: `<PasswordInput label="New password" autoComplete="new-password" validationMode="onChange" validate={(v) => v.length < 8 && 'At least 8 characters'} />`,
});
export const __namedExportsOrder = ['Playground', 'Basic', 'Validation'];
