# Text Input

A single-line text field with a floating label, built on the Base UI Input. It is the text field: Number Input, Select Input, Combobox Input, Text Area Input, Search Input and Message Input are made of the same shell, so `size`, `textSize`, the label and the placeholder are the same in all of them. Several lines are the Text Area Input

A single-line text field with a floating label

## Usage

**Do**

- Name every field: an inside label (it floats), an outside title, an inline label (in the line, like a placeholder) or none with an accessible name
- Add a placeholder only when the person asks for it: with a label on, do not invent one. A field with no visible label (a search) has its placeholder as its only hint
- Check a value with `validate` on the field: it returns the message ("Email must include @") and the field shows it in its caption with the status `error`; a `Form` checks every field at the submit and focuses the first wrong one
- Size the field to the expected input
- Mark as required only what is

**Don't**

- Use the placeholder in place of a label, or the label as a placeholder: they are two things
- Use a single-line field for long text: use the Text Area Input
- Mark every field as required
- Use `type="password"` for a password: use the Password Input

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'standard' \| 'ghost'` | `'standard'` | Visual variant: `standard` has a background (the main one), `ghost` has none (specific scenarios, for example a chat) |
| `size` | `'sm' \| 'md'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text |
| `textSize` | `14 \| 16` | — | The text size in px, apart from the height (the same prop as the Button has): a 48px field with 16px text. Without it the text follows `size` (or the ControlRow: 16, and 14 in the sm row). An inside label has the size of the text until the field is in focus or has a value, then it is one step smaller |
| `label` | `ReactNode` | — | The name of the field. Inside it has the size of the text and floats up one step smaller in focus or with a value; see `labelPlacement`. Without a visible label (`labelPlacement="none"`) a string `label` is the accessible name |
| `labelPlacement` | `'inside' \| 'outside' \| 'inline' \| 'none'` | `'inside'` | Where the label stands: `inside` is in the box and floats (it has the size of the text, and goes up one step smaller when the field is in focus or has a value); `outside` is a semi-bold title above the box; `inline` is the label written in the line of the field, where a placeholder is, with no float: it goes when something is typed (a text `label`; the `placeholder` is not shown then); `none` has no visible label (a string `label` is then the accessible name of the field) |
| `placeholder` | `string` | — | A hint of what to type, apart from the label. With an inside label it shows in gray under the floated label when the field is in focus and empty; with an outside label or none it shows before the focus, and in focus until the first character |
| `prefix` | `ReactNode` | — | Prefix before the value (for example a currency); visible on focus or value |
| `suffix` | `ReactNode` | — | Suffix after the value; visible on focus or value |
| `startIcon` | `ReactNode` | — | Icon at the start of the field (24px) |
| `action` | `'clear' \| 'none' \| 'info' \| ReactNode` | `'clear'` | The action at the end of the field: `clear` is the × button (it shows while the field is in focus and has a character; the default, but not for a read-only field), `none` has none, `info` is an information button (see `onAction`), an element is a custom action (any icon or button). A password has its own field, the Password Input |
| `actionLabel` | `string` | — | The accessible name of the built-in action button (clear or info): "Clear" and "More information" by default |
| `onAction` | `() => void` | — | Called when the `info` button is pressed |
| `onClear` | `() => void` | — | Called after the field is cleared with the × button. The field clears the value itself (an ordinary onChange with an empty value fires too) |
| `status` | `'error' \| 'warning' \| 'success'` | — | Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green. A field with no status is normal; `disabled` and `loading` are their own props. With `validate` the field sets `error` itself |
| `caption` | `ReactNode \| { normal?: ReactNode; error?: ReactNode; warning?: ReactNode; success?: ReactNode }` | — | The only text under the field: a gray hint, and with `status` a colored message. One text, or an object by status (`{ normal: "We send the receipt here", error: "Enter an email" }`): the field shows the one of its status, and `normal` where a status has none. There is no caption prop for each status |
| `disabled` | `boolean` | `false` | Disabled state |
| `loading` | `boolean` | `false` | Loading state: a skeleton instead of the content, input is blocked |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |
| `value` | `string` | — | Value (controlled) |
| `defaultValue` | `string` | — | Initial value (uncontrolled) |
| `onValueChange` | `(value: string, details: { reason: string; event: Event }) => void` | — | Called with the new value on every change, as the other fields do; `details.event` is the event of the input |
| `onChange` | `(event) => void` | — | Called on every change with the event of the input (`onValueChange` gives the value) |
| `type` | `string` | `'text'` | Input type. A password is the Password Input, a search the Search Input, a message the Message Input |
| `fieldName` | `string` | — | @internal The name of the field for its form when the input itself carries no name (the Number Input with a format) |
| `className` | `string` | — | Extra class on the outer wrapper (merged) |
| `ref` | `Ref<HTMLInputElement>` | — | Ref to the input element itself |

## Examples

- Actions
- Caption
- Label And Placeholder
- Outside Label
- Prefix Suffix
- Sizes
- States
- Types
- Validation
- With Icon

Live page: https://baseuikit.vercel.app/#/components/text-input
