import { Textarea } from '../components/Textarea.jsx';
import { meta, playground, example } from './_helpers.jsx';

const Col = ({ children }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)', maxWidth: 360 }}>{children}</div>;
export default meta({
  title: 'Components/Textarea',
  component: Textarea,
  args: { label: 'Message', labelPlacement: 'inside', placeholder: '', variant: 'filled', size: 'md', minRows: 3, resize: 'auto', caption: '', disabled: false, loading: false },
  argTypes: {
    label: { control: 'text' },
    labelPlacement: { control: 'inline-radio', options: ['inside', 'outside', 'none'] },
    placeholder: { control: 'text' },
    variant: { control: 'inline-radio', options: ['filled', 'standard'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    minRows: { control: 'number' },
    maxRows: { control: 'number' },
    resize: { control: 'inline-radio', options: ['auto', 'vertical', 'none'] },
    caption: { control: 'text' },
    status: { control: 'inline-radio', options: ['none', 'error', 'warning', 'success'], mapping: { none: undefined } },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
  render: (args) => <div style={{ maxWidth: 360 }}><Textarea {...args} /></div>,
});
export const Playground = playground({ source: '{}' });
export const Rows = example({
  name: 'Rows',
  description: 'It has `minRows` rows when empty and grows with its text up to `maxRows`, then it scrolls.',
  render: () => (
    <Col>
      <Textarea label="Notes" placeholder="Anything the seller should know" defaultValue={'First line\nSecond line'} />
      <Textarea label="A short note" minRows={2} maxRows={4} placeholder="Two to four rows" />
    </Col>
  ),
  source: `<Textarea label="Notes" minRows={2} maxRows={4} placeholder="Anything the seller should know" />`,
});
export const Resize = example({
  name: 'Resize',
  description: '`auto` grows with the text; `vertical` is a fixed height with a handle to drag it; `none` is a fixed height.',
  render: () => (
    <Col>
      <Textarea label="Auto" resize="auto" />
      <Textarea label="Vertical" resize="vertical" />
      <Textarea label="None" resize="none" />
    </Col>
  ),
  source: `<Textarea label="Review" resize="vertical" />`,
});
export const Labels = example({
  name: 'Labels',
  description: 'The label is inside (it floats), outside (a title) or none; the placeholder is a hint apart from it.',
  render: () => (
    <Col>
      <Textarea label="What happened" placeholder="Describe the problem" />
      <Textarea label="What happened" labelPlacement="outside" placeholder="Describe the problem" />
      <Textarea label="What happened" labelPlacement="none" placeholder="Describe the problem" />
    </Col>
  ),
  source: `<Textarea label="What happened" labelPlacement="outside" placeholder="Describe the problem" />`,
});
export const States = example({
  name: 'States',
  render: () => (
    <Col>
      <Textarea label="Message" caption="Caption" defaultValue="Filled text" status="error" />
      <Textarea label="Message" disabled />
      <Textarea label="Message" loading />
    </Col>
  ),
  source: `<Textarea label="Message" caption="Caption" status="error" />`,
});
export const __namedExportsOrder = ['Playground', 'Rows', 'Resize', 'Labels', 'States'];
