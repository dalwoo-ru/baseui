import { useState } from '../react.js';
import { MessageInput } from '../components/MessageInput.jsx';
import { meta, playground, example } from './_helpers.jsx';

const Col = ({ children }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)', maxWidth: 360 }}>{children}</div>;
export default meta({
  title: 'Components/Message Input',
  component: MessageInput,
  args: { placeholder: 'Write to the seller', variant: 'standard', size: 'md', maxRows: 6, sendOnEnter: true, disabled: false, loading: false },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    variant: { control: 'inline-radio', options: ['standard', 'ghost'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    minRows: { control: 'number' },
    maxRows: { control: 'number' },
    sendOnEnter: { control: 'boolean' },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
  render: (args) => <div style={{ maxWidth: 360 }}><MessageInput {...args} /></div>,
});
export const Playground = playground({ source: '{}' });
export const Conversation = example({
  name: 'Conversation',
  description: 'Enter sends, Shift+Enter starts a new line; the field grows to `maxRows` and clears itself after a send. With nothing to send the button stays active and puts the focus in the field.',
  render: () => {
    const Demo = () => {
      const [sent, setSent] = useState(['Hello, is the order on its way?']);
      return (
        <Col>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-2)' }}>
            {sent.map((t, i) => <li key={i} style={{ whiteSpace: 'pre-wrap' }}>{t}</li>)}
          </ul>
          <MessageInput placeholder="Message" onSend={(t) => setSent((s) => [...s, t])} />
        </Col>
      );
    };
    return <Demo />;
  },
  source: `<MessageInput placeholder="Message" onSend={(text) => send(text)} />`,
});
export const SendOnEnter = example({
  name: 'Send on Enter',
  description: 'With `sendOnEnter={false}` Enter starts a new line and only the button sends.',
  render: () => (
    <Col>
      <MessageInput sendOnEnter={false} placeholder="Message" />
    </Col>
  ),
  source: `<MessageInput sendOnEnter={false} />`,
});
export const __namedExportsOrder = ['Playground', 'Conversation', 'SendOnEnter'];
