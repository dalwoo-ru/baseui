# Text Area Input

A text field of several lines (the name is shadcn’s), in the same shell as the Text Input: the same box, label, placeholder, caption and states. It grows with its text, from `minRows` to `maxRows`

A text field of several lines, in the shell of the Text Input

## Usage

**Do**

- Use it for text of several lines: a message, a review, a note
- Give it a label like the Text Input, and `minRows` for the height people expect
- Let it grow with its text (`resize="auto"`) and cap it with `maxRows`

**Don't**

- Use it for one line of text: use the Text Input
- Make the height a fixed number of pixels: use `minRows`

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'standard' \| 'ghost'` | `'standard'` | Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar) |
| `size` | `'sm' \| 'md'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text |
| `textSize` | `14 \| 16` | — | The text size in px, apart from the height (the same prop as the Button has): a 48px field with 16px text. Without it the text follows `size` (or the ControlRow: 16, and 14 in the sm row). An inside label has the size of the text until the field is in focus or has a value, then it is one step smaller |
| `label` | `ReactNode` | — | The name of the field; see `labelPlacement` |
| `labelPlacement` | `'inside' \| 'outside' \| 'inline' \| 'none'` | `'inside'` | Where the label stands: `inside` is in the box and floats (it has the size of the text, and goes up one step smaller when the field is in focus or has a value); `outside` is a semi-bold title above the box; `inline` is the label written in the line of the field, where a placeholder is, with no float: it goes when something is typed (a text `label`; the `placeholder` is not shown then); `none` has no visible label (a string `label` is then the accessible name of the field) |
| `placeholder` | `string` | — | A hint of what to type, apart from the label. With an inside label it shows in gray under the floated label when the field is in focus and empty; with an outside label or none it shows before the focus, and in focus until the first character |
| `caption` | `ReactNode` | — | The only text under the field: a gray hint, and with `status` a colored message |
| `status` | `'error' \| 'warning' \| 'success'` | — | Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green |
| `loading` | `boolean` | `false` | Loading state: a skeleton instead of the content, input is blocked |
| `minRows` | `number` | `3` | The number of rows the field has when it is empty (and the least it has) |
| `maxRows` | `number` | — | The most rows the field grows to; then it scrolls. Without it the field grows with its text |
| `startIcon` | `ReactNode` | — | Icon at the start of the field (24px) |
| `action` | `ReactNode` | — | A custom action at the end of the field (a button): it stands at the bottom corner when the field grows |
| `resize` | `'auto' \| 'vertical' \| 'none'` | `'auto'` | How the height is set: `auto` grows with the text; `vertical` is `minRows` high with a handle to drag its height; `none` is `minRows` high and fixed (it scrolls) |
| `value` | `string` | — | Value (controlled) |
| `defaultValue` | `string` | — | Initial value (uncontrolled) |
| `onChange` | `(event) => void` | — | Called on every change |
| `onValueChange` | `(value: string, details: { reason: string; event: Event }) => void` | — | Called with the new value on every change, as the other fields do |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |
| `disabled` | `boolean` | `false` | Disabled state |
| `className` | `string` | — | Extra class on the outer wrapper (merged) |
| `ref` | `Ref<HTMLTextAreaElement>` | — | Ref to the textarea itself |

## Examples

- Labels
- Resize
- Rows
- States

Live page: https://baseuikit.vercel.app/#/components/text-area-input
