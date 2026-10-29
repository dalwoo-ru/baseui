import { TextField } from '../components/TextField.jsx';
import { InfoCircle, Heart } from './_ui.jsx';
import { meta, playground, example } from './_helpers.jsx';

const Col = ({ children }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--baseui-spacing-4)', maxWidth: 360 }}>{children}</div>;
const info = (
  <button type="button" className="bui-input__icon-button" aria-label="Info">
    <InfoCircle size={24} />
  </button>
);
export default meta({
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Label', variant: 'filled', size: 'md', floatingLabel: true, caption: '', disabled: false, loading: false, action: 'none', multiline: false },
  argTypes: {
    label: { control: 'text' },
    variant: { control: 'inline-radio', options: ['filled', 'standard'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    floatingLabel: { control: 'boolean' },
    caption: { control: 'text' },
    status: { control: 'inline-radio', options: ['none', 'error', 'warning', 'success'], mapping: { none: undefined } },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    action: { control: 'inline-radio', options: ['none', 'clear', 'info', 'custom'] },
    multiline: { control: 'boolean' },
    minRows: { control: 'number', if: { arg: 'multiline', eq: true } },
    maxRows: { control: 'number', if: { arg: 'multiline', eq: true } },
    prefix: { control: 'text' },
    suffix: { control: 'text' },
  },
  render: (args) => (
    <TextField
      {...args}
      clearable={args.action === 'clear'}
      actionLabel={args.action === 'clear' ? 'Clear' : undefined}
      action={
        args.action === 'info' ? (
          info
        ) : args.action === 'custom' ? (
          <button type="button" className="bui-input__icon-button" aria-label="Custom action">
            <Heart size={24} />
          </button>
        ) : undefined
      }
    />
  ),
});
export const Playground = playground({ source: '{}' });
export const Types = example({
  name: 'Types',
  render: () => (
    <Col>
      <TextField label="Filled" defaultValue="Filled text" />
      <TextField label="Standard" variant="standard" defaultValue="Filled text" />
    </Col>
  ),
  source: `<TextField label="Filled" variant="filled" />`,
});
export const States = example({
  name: 'States',
  render: () => (
    <Col>
      <TextField label="Empty" />
      <TextField label="Filled" defaultValue="Filled text" />
      <TextField label="Error" defaultValue="Filled text" status="error" caption="Error text" />
      <TextField label="Warning" defaultValue="Filled text" status="warning" caption="Please note" />
      <TextField label="Success" defaultValue="Filled text" status="success" caption="All good" />
      <TextField label="Disabled" disabled />
      <TextField label="Disabled filled" defaultValue="Filled text" disabled />
      <TextField label="Loading" loading />
    </Col>
  ),
  source: `<TextField label="Error" status="error" caption="Error text" />`,
});
export const Sizes = example({
  name: 'Sizes',
  render: () => (
    <Col>
      <TextField label="Medium" defaultValue="Filled text" />
      <TextField label="Small" size="sm" defaultValue="Filled text" />
    </Col>
  ),
  source: `<TextField size="sm" label="Small" />`,
});
export const Actions = example({
  name: 'Actions',
  render: () => (
    <Col>
      <TextField label="Clearable" clearable actionLabel="Clear" defaultValue="Filled text" />
      <TextField label="Password" type="password" actionLabel="Show/hide password" defaultValue="secret123" />
      <TextField label="Password (empty: the eye shows on focus)" type="password" actionLabel="Show/hide password" />
      <TextField label="Custom (visible even when empty)" action={info} />
    </Col>
  ),
  source: `<TextField label="Clearable" clearable actionLabel="Clear" />`,
});
export const Multiline = example({
  name: 'Multiline',
  render: () => (
    <Col>
      <TextField label="Multiline" multiline defaultValue={'Multiline\nFilled text'} />
      <TextField label="minRows=2, maxRows=4" multiline minRows={2} maxRows={4} />
    </Col>
  ),
  source: `<TextField label="Notes" multiline minRows={2} maxRows={4} />`,
});
export const PlaceholderLabel = example({
  name: 'Placeholder Label',
  render: () => (
    <Col>
      <TextField label="Label" floatingLabel={false} />
      <TextField label="Label" floatingLabel={false} defaultValue="Filled text" />
    </Col>
  ),
  source: `<TextField label="Label" floatingLabel={false} />`,
});
export const WithIcon = example({
  name: 'With Icon',
  render: () => (
    <Col>
      <TextField label="Label" startIcon={<Heart size={24} />} />
    </Col>
  ),
  source: `<TextField label="Label" startIcon={<Heart />} />`,
});
export const Search = example({
  name: 'Search',
  render: () => (
    <Col>
      <TextField type="search" />
      <TextField type="search" label="Search people" defaultValue="Amelia" />
      <TextField type="search" size="sm" />
    </Col>
  ),
  source: `<TextField type="search" />
<TextField type="search" label="Search people" />`,
});
export const Caption = example({
  name: 'Caption',
  render: () => (
    <Col>
      <TextField label="Label" caption="Caption" />
      <TextField label="Label" defaultValue="Filled text" caption="Caption" status="error" />
    </Col>
  ),
  source: `<TextField label="Label" caption="Caption" />`,
});
export const PrefixSuffix = example({
  name: 'Prefix Suffix',
  render: () => (
    <Col>
      <TextField label="Label" prefix="$" defaultValue="Filled text" />
      <TextField label="Label" suffix="$" defaultValue="Filled text" />
    </Col>
  ),
  source: `<TextField label="Label" prefix="$" />`,
});
export const __namedExportsOrder = [
  'Playground',
  'Types',
  'States',
  'Sizes',
  'Actions',
  'Multiline',
  'PlaceholderLabel',
  'WithIcon',
  'Search', 'Caption',
  'PrefixSuffix',
];
