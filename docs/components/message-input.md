# Message Input

The field of a messenger or a chat: a Text Area Input that grows from one row to `maxRows` with a send button inside. Enter sends, Shift+Enter starts a new line

The field of a messenger or a chat: it grows with the text, with a send button inside

## Usage

**Do**

- Use it for the field of a chat or a messenger: it grows with the text and has the send button inside
- Let Enter send and Shift+Enter start a new line (the default)

**Don't**

- Put a send button beside a Text Input: use this field
- Use it for a form field that is not a message: use the Text Area Input

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Message'` | The accessible name of the field (it is not drawn); also the placeholder when there is none |
| `placeholder` | `string` | — | The hint ("Write to the seller"); by default the label |
| `sendLabel` | `string` | `'Send'` | The accessible name of the send button |
| `onSend` | `(text: string) => void` | — | Called with the trimmed text when the button is pressed, or Enter is (see `sendOnEnter`); not called while the field is empty (pressing the button then puts the focus in the field) |
| `sendOnEnter` | `boolean` | `true` | Enter sends and Shift+Enter starts a new line; with false Enter starts a new line and only the button sends |
| `minRows` | `number` | `1` | The rows the field has when it is empty |
| `maxRows` | `number` | `6` | The most rows the field grows to; then it scrolls |
| `startIcon` | `ReactNode` | — | Icon or button at the start of the field (an attachment) |
| `size` | `'sm' \| 'md'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text |
| `variant` | `'standard' \| 'ghost'` | `'standard'` | Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar) |
| `value` | `string` | — | Value (controlled): then the field does not clear itself after a send |
| `defaultValue` | `string` | — | Initial value (uncontrolled) |
| `onChange` | `(event) => void` | — | Called on every change |
| `onKeyDown` | `(event) => void` | — | Called on every key; preventDefault() keeps Enter from sending |
| `disabled` | `boolean` | `false` | Disabled state |
| `loading` | `boolean` | `false` | Loading state: the field and the button are blocked |
| `className` | `string` | — | Extra class on the outer wrapper (merged) |
| `ref` | `Ref<HTMLTextAreaElement>` | — | Ref to the textarea itself |

## Examples

- Conversation
- Send On Enter

Live page: https://baseuikit.vercel.app/#/components/message-input
