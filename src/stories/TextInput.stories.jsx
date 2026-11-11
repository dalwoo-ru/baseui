import { TextInput } from '../components/TextInput.jsx';
import { Icon } from '../components/Icon.jsx';
import { Form } from '../components/Form.jsx';
import { Button } from '../components/Button.jsx';
import { Heart } from './_ui.jsx';
import { meta, playground, example } from './_helpers.jsx';

const Col = ({ children }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)', maxWidth: 360 }}>{children}</div>;
// the icons a custom action can take in the Settings
const ICONS = { heart: 'Heart', star: 'Star01', bell: 'Bell01', settings: 'Settings02' };
const STATUSES = ['normal', 'error', 'warning', 'success', 'disabled', 'loading'];
// the caption of each status is its own setting of the page (one field of the panel at a time) and one prop of the component: an object by status
const captionOf = (status) => ({ if: { arg: 'status', in: status === 'normal' ? ['normal', 'disabled', 'loading'] : [status] }, title: 'caption', group: 'State', control: 'text', labelPlacement: 'inside', docs: false });

// The Settings follow the order of the component: the look, the label and the hint, the state and its caption, the action, what stands inside the box.
// the label is one choice: inside (it floats), outside (a title), inline (in the line, like a placeholder) or none; its text is a setting of its own.
export default meta({
  title: 'Components/Text Input',
  component: TextInput,
  args: {
    variant: 'standard', size: 'md', textSize: 16,
    labelText: 'Label', labelPlacement: 'inside', placeholder: '',
    status: 'normal', captionNormal: '', captionError: 'Error text', captionWarning: 'Please note', captionSuccess: 'All good',
    action: 'clear', actionIcon: 'heart', prefix: '', suffix: '',
  },
  argTypes: {
    // Look
    variant: { control: 'inline-radio', options: ['standard', 'ghost'] },
    size: { control: 'inline-radio', options: ['sm', 'md'], row: 'size', derive: (v) => ({ textSize: v === 'sm' ? 14 : 16 }) },
    textSize: { control: 'inline-radio', options: [14, 16], row: 'size' },
    // Label
    labelPlacement: { control: 'inline-radio', options: ['inside', 'outside', 'inline', 'none'] },
    labelText: { control: 'text', title: 'label text', group: 'Label', labelPlacement: 'outside', docs: false },
    // Control
    placeholder: { control: 'text', labelPlacement: 'outside' },
    prefix: { control: 'text', labelPlacement: 'inside', row: 'affix' },
    suffix: { control: 'text', labelPlacement: 'inside', row: 'affix' },
    action: { control: 'inline-radio', options: ['clear', 'none', 'info', 'custom'], own: true },
    actionIcon: { control: 'inline-radio', options: Object.keys(ICONS), title: 'icon', group: 'Control', if: { arg: 'action', eq: 'custom' }, docs: false },
    // State: one choice of what the field is now; the status and the other two props of the component are set from it
    status: { control: 'inline-radio', options: STATUSES, title: 'state', group: 'State', own: true },
    captionNormal: captionOf('normal'),
    captionError: captionOf('error'),
    captionWarning: captionOf('warning'),
    captionSuccess: captionOf('success'),
    disabled: false,
    loading: false,
  },
  render: ({ labelText, labelPlacement, placeholder, status, captionNormal, captionError, captionWarning, captionSuccess, action, actionIcon, ...args }) => {
    return (
      <TextInput
        {...args}
        label={labelText}
        labelPlacement={labelPlacement}
        // with no visible label the placeholder is the only hint of the field: the text of the label stands in for it
        placeholder={placeholder || (labelPlacement === 'none' ? labelText : undefined)}
        status={['error', 'warning', 'success'].includes(status) ? status : undefined}
        disabled={status === 'disabled'}
        loading={status === 'loading'}
        caption={{ normal: captionNormal, error: captionError, warning: captionWarning, success: captionSuccess }}
        action={action === 'custom' ? <button type="button" className="bui-input__icon-button" aria-label="Custom action"><Icon name={ICONS[actionIcon]} size={24} /></button> : action}
        actionLabel={action === 'clear' ? 'Clear' : undefined}
      />
    );
  },
});
export const Playground = playground({ source: '{}' });
export const Types = example({
  name: 'Types',
  render: () => (
    <Col>
      <TextInput label="Standard" defaultValue="Filled text" />
      <TextInput label="Ghost" variant="ghost" defaultValue="Filled text" />
    </Col>
  ),
  source: `<TextInput label="Standard" />
<TextInput label="Ghost" variant="ghost" />`,
});
export const States = example({
  name: 'States',
  render: () => (
    <Col>
      <TextInput label="Empty" />
      <TextInput label="Filled" defaultValue="Filled text" />
      <TextInput label="Error" defaultValue="Filled text" status="error" caption="Error text" />
      <TextInput label="Warning" defaultValue="Filled text" status="warning" caption="Please note" />
      <TextInput label="Success" defaultValue="Filled text" status="success" caption="All good" />
      <TextInput label="Disabled" disabled />
      <TextInput label="Disabled filled" defaultValue="Filled text" disabled />
      <TextInput label="Loading" loading />
    </Col>
  ),
  source: `<TextInput label="Error" status="error" caption="Error text" />`,
});
export const Sizes = example({
  name: 'Sizes',
  render: () => (
    <Col>
      <TextInput label="Medium" defaultValue="Filled text" />
      <TextInput label="Small" size="sm" defaultValue="Filled text" />
    </Col>
  ),
  source: `<TextInput size="sm" label="Small" />`,
});
export const Actions = example({
  name: 'Actions',
  render: () => (
    <Col>
      <TextInput label="Clear (the default)" defaultValue="Filled text" />
      <TextInput label="None" action="none" defaultValue="Filled text" />
      <TextInput label="Info" action="info" actionLabel="More about this field" defaultValue="Filled text" />
      <TextInput label="Custom (visible even when empty)" action={<button type="button" className="bui-input__icon-button" aria-label="Favorite"><Heart size={24} /></button>} />
    </Col>
  ),
  source: `<TextInput label="Name" />                          // action="clear" is the default
<TextInput label="Name" action="none" />
<TextInput label="Name" action="info" onAction={showHelp} />
<TextInput label="Name" action={<MyButton />} />`,
});
export const Validation = example({
  name: 'Validation',
  description: 'The field checks its own value: `validate` returns the message when the value is wrong, and the field shows it in its caption with the status `error`. By default it runs at the submit of the form and again on every change after that (`validationMode`: `onBlur`, `onChange`). A `Form` checks every field at the submit, puts the focus on the first wrong one and calls `onSubmit` only when all are right. Press Save changes with an empty field',
  render: () => (
    <Form onSubmit={() => {}} style={{ maxWidth: 360 }}>
      <TextInput label="Email" validate={(v) => (!v.includes('@') ? 'Enter an email with @' : null)} caption="We send the receipt here" />
      <TextInput label="Nickname" validationMode="onChange" validate={(v) => (v.length < 3 ? 'At least 3 characters' : null)} defaultValue="ab" />
      <Button variant="primary" type="submit" label="Save changes" />
    </Form>
  ),
  source: `<Form onSubmit={save}>
  <TextInput label="Email" validate={(v) => !v.includes('@') && 'Enter an email with @'} />
  <TextInput label="Nickname" validationMode="onChange" validate={(v) => v.length < 3 && 'At least 3 characters'} />
  <Button variant="primary" type="submit" label="Save changes" />
</Form>`,
});
export const LabelAndPlaceholder = example({
  name: 'Label and Placeholder',
  description: 'The label names the field: inside (it has the size of the text, and floats up one step smaller in focus or with a value), outside (a title above the box), inline (written in the line, where a placeholder is, and gone when something is typed) or none (an accessible name only). The placeholder is a hint of what to type, apart from the label, and is added only on request: with an inside label it shows in gray under the floated label, with the others before the focus.',
  render: () => (
    <Col>
      <TextInput label="Full name" />
      <TextInput label="Full name" labelPlacement="outside" placeholder="As on the passport" />
      <TextInput label="Full name" labelPlacement="inline" />
      <TextInput label="Full name" labelPlacement="none" placeholder="Full name" />
    </Col>
  ),
  source: `<TextInput label="Full name" />                                                    // inside: floats
<TextInput label="Full name" labelPlacement="outside" placeholder="As on the passport" />
<TextInput label="Full name" labelPlacement="inline" />                            // in the line, like a placeholder
<TextInput label="Full name" labelPlacement="none" placeholder="Full name" />      // a name for a screen reader only`,
});
export const OutsideLabel = example({
  name: 'Outside Label',
  description: 'The label is a title above the box, as the title of a group of radios or tags; the box takes a placeholder.',
  render: () => (
    <Col>
      <TextInput label="Full name" labelPlacement="outside" placeholder="As on the passport" />
      <TextInput label="Email" labelPlacement="outside" caption="We send the receipt here" />
    </Col>
  ),
  source: `<TextInput label="Full name" labelPlacement="outside" placeholder="As on the passport" />`,
});
export const WithIcon = example({
  name: 'With Icon',
  render: () => (
    <Col>
      <TextInput label="Label" startIcon={<Heart size={24} />} />
    </Col>
  ),
  source: `<TextInput label="Label" startIcon={<Heart />} />`,
});
export const Caption = example({
  name: 'Caption',
  description: 'The caption is one prop: a text for every state, or an object by status. The field shows the text of its status, and `normal` where a status has none',
  render: () => (
    <Col>
      <TextInput label="Label" caption="Caption" />
      <TextInput label="Email" defaultValue="name" status="error" caption={{ normal: 'We send the receipt here', error: 'Enter an email with @' }} />
      <TextInput label="Email" defaultValue="name@mail.com" status="success" caption={{ normal: 'We send the receipt here', success: 'Looks right' }} />
    </Col>
  ),
  source: `<TextInput label="Email" status={error ? 'error' : undefined}
  caption={{ normal: 'We send the receipt here', error: 'Enter an email with @' }} />`,
});
export const PrefixSuffix = example({
  name: 'Prefix Suffix',
  render: () => (
    <Col>
      <TextInput label="Label" prefix="$" defaultValue="Filled text" />
      <TextInput label="Label" suffix="$" defaultValue="Filled text" />
    </Col>
  ),
  source: `<TextInput label="Label" prefix="$" />`,
});
export const __namedExportsOrder = [
  'Playground',
  'Types',
  'States',
  'Sizes',
  'Actions',
    'LabelAndPlaceholder',
  'OutsideLabel',
  'WithIcon',
  'Caption',
  'Validation',
  'PrefixSuffix',
];
