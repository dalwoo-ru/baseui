import { TextAreaInput } from '../components/TextAreaInput.jsx';
import { meta, playground, example } from './_helpers.jsx';

const Col = ({ children }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)', maxWidth: 360 }}>{children}</div>;
export default meta({
  title: 'Components/Text Area Input',
  component: TextAreaInput,
  args: { label: 'Message', labelPlacement: 'inside', placeholder: '', variant: 'standard', size: 'md', minRows: 3, resize: 'auto', caption: '', disabled: false, loading: false },
  argTypes: {
    label: { control: 'text' },
    labelPlacement: { control: 'inline-radio', options: ['inside', 'outside', 'inline', 'none'] },
    placeholder: { control: 'text' },
    variant: { control: 'inline-radio', options: ['standard', 'ghost'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    minRows: { control: 'number' },
    maxRows: { control: 'number' },
    resize: { control: 'inline-radio', options: ['auto', 'vertical', 'none'] },
    caption: { control: 'text' },
    status: { control: 'inline-radio', options: ['none', 'error', 'warning', 'success'], mapping: { none: undefined } },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
  render: (args) => <div style={{ maxWidth: 360 }}><TextAreaInput {...args} /></div>,
});
export const Playground = playground({ source: '{}' });
export const Rows = example({
  name: 'Rows',
  description: 'It has `minRows` rows when empty and grows with its text up to `maxRows`, then it scrolls.',
  render: () => (
    <Col>
      <TextAreaInput label="Notes" defaultValue={'First line\nSecond line'} />
      <TextAreaInput label="A short note" minRows={2} maxRows={4} />
    </Col>
  ),
  source: `<TextAreaInput label="Notes" minRows={2} maxRows={4} />`,
});
export const Resize = example({
  name: 'Resize',
  description: '`auto` grows with the text; `vertical` is a fixed height with a handle to drag it; `none` is a fixed height.',
  render: () => (
    <Col>
      <TextAreaInput label="Auto" resize="auto" />
      <TextAreaInput label="Vertical" resize="vertical" />
      <TextAreaInput label="None" resize="none" />
    </Col>
  ),
  source: `<TextAreaInput label="Review" resize="vertical" />`,
});
export const Labels = example({
  name: 'Labels',
  description: 'The label is inside (it floats), outside (a title) or none; the placeholder is a hint apart from it.',
  render: () => (
    <Col>
      <TextAreaInput label="What happened" placeholder="Describe the problem" />
      <TextAreaInput label="What happened" labelPlacement="outside" placeholder="Describe the problem" />
      <TextAreaInput label="What happened" labelPlacement="none" placeholder="Describe the problem" />
    </Col>
  ),
  source: `<TextAreaInput label="What happened" labelPlacement="outside" placeholder="Describe the problem" />`,
});
export const States = example({
  name: 'States',
  render: () => (
    <Col>
      <TextAreaInput label="Message" caption="Caption" defaultValue="Filled text" status="error" />
      <TextAreaInput label="Message" disabled />
      <TextAreaInput label="Message" loading />
    </Col>
  ),
  source: `<TextAreaInput label="Message" caption="Caption" status="error" />`,
});
export const __namedExportsOrder = ['Playground', 'Rows', 'Resize', 'Labels', 'States'];
