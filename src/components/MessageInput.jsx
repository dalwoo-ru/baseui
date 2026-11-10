import { useState, useRef } from '../react.js';
import { TextAreaInput } from './TextAreaInput.jsx';
import { IconButton } from './Button.jsx';
import { Icon } from './Icon.jsx';
import { describe } from '../doc.js';

/**
 * The field of a messenger or a chat: a Text Area Input of one row that grows with the text up to `maxRows`, with a send button inside at its end. Enter sends, Shift+Enter starts a new line;
 * the button stays active while there is nothing to send (rule U11): pressing it then puts the focus in the field. It has no visible label (its `label`, "Message" by default, is the accessible name) and a placeholder. It clears itself after a send
 * unless its value is controlled.
 */
export function MessageInput({
  label = 'Message',
  placeholder,
  sendLabel = 'Send',
  onSend,
  sendOnEnter = true,
  minRows = 1,
  maxRows = 6,
  startIcon,
  value,
  defaultValue,
  onChange,
  disabled = false,
  loading = false,
  onKeyDown,
  ...rest
}) {
  const [inner, setInner] = useState(defaultValue ?? '');
  const text = value !== undefined ? value : inner;
  const area = useRef(null);
  const empty = !String(text).trim();
  const change = (e) => {
    if (value === undefined) setInner(e.target.value);
    onChange?.(e);
  };
  const send = () => {
    if (disabled || loading) return;
    if (empty) {
      area.current?.focus();
      return;
    }
    onSend?.(String(text).trim());
    if (value === undefined) setInner('');
    area.current?.focus();
  };
  const press = (e) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (sendOnEnter && e.key === 'Enter' && !e.shiftKey && !e.nativeEvent?.isComposing) {
      e.preventDefault();
      send();
    }
  };
  return (
    <TextAreaInput
      {...rest}
      ref={area}
      className={['bui-message', rest.className].filter(Boolean).join(' ')}
      label={label}
      labelPlacement="none"
      placeholder={placeholder ?? (typeof label === 'string' ? label : undefined)}
      minRows={minRows}
      maxRows={maxRows}
      startIcon={startIcon}
      value={text}
      onChange={change}
      onKeyDown={press}
      disabled={disabled}
      loading={loading}
      action={<IconButton type="button" variant="primary" size="sm" label={sendLabel} icon={<Icon name="Send01" size={20} />} disabled={disabled || loading} onClick={send} />}
    />
  );
}
describe(MessageInput, 'The field of a messenger or a chat: a Text Area Input that grows from one row to `maxRows` with a send button inside. Enter sends, Shift+Enter starts a new line', {
  label: ['string', "'Message'", 'The accessible name of the field (it is not drawn); also the placeholder when there is none'],
  placeholder: ['string', null, 'The hint ("Write to the seller"); by default the label'],
  sendLabel: ['string', "'Send'", 'The accessible name of the send button'],
  onSend: ['(text: string) => void', null, 'Called with the trimmed text when the button is pressed, or Enter is (see `sendOnEnter`); not called while the field is empty (pressing the button then puts the focus in the field)'],
  sendOnEnter: ['boolean', 'true', 'Enter sends and Shift+Enter starts a new line; with false Enter starts a new line and only the button sends'],
  minRows: ['number', '1', 'The rows the field has when it is empty'],
  maxRows: ['number', '6', 'The most rows the field grows to; then it scrolls'],
  startIcon: ['ReactNode', null, 'Icon or button at the start of the field (an attachment)'],
  size: ["'sm' | 'md'", "'md'", 'Size: md is 56px with 16px text, sm is 48px with 14px text'],
  variant: ["'standard' | 'ghost'", "'standard'", 'Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar)'],
  value: ['string', null, 'Value (controlled): then the field does not clear itself after a send'],
  defaultValue: ['string', null, 'Initial value (uncontrolled)'],
  onChange: ['(event) => void', null, 'Called on every change'],
  onKeyDown: ['(event) => void', null, 'Called on every key; preventDefault() keeps Enter from sending'],
  disabled: ['boolean', 'false', 'Disabled state'],
  loading: ['boolean', 'false', 'Loading state: the field and the button are blocked'],
  className: ['string', null, 'Extra class on the outer wrapper (merged)'],
  ref: ['Ref<HTMLTextAreaElement>', null, 'Ref to the textarea itself'],
});
