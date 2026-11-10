# Radio

A group of radio buttons: the value is the `value` of the selected option. An error is a message under the group (`status="error"` and a `caption`); the circles do not turn red

Radio buttons for choosing one option from a list

## Usage

**Do**

- Keep it to 2–7 options
- Pre-select a sensible default
- Use clear labels that differ at a glance

**Don't**

- Use it when several can be chosen: use CheckboxGroup
- Use it for a long list: use Select Input
- Lay out more than 4 options in a row

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | — | Group title |
| `options` | `Array<{ value: string; label: ReactNode; disabled?: boolean }>` | — | The radio buttons of the group |
| `value` | `string \| null` | — | Selected value (controlled); null means nothing is selected |
| `defaultValue` | `string` | — | Initial value (uncontrolled) |
| `onValueChange` | `(value: string, details: { reason: string; event?: Event }) => void` | — | Called with the value of the selected option |
| `status` | `'error'` | — | The state of the control: `error` marks it invalid for a screen reader and shows the caption as an error (there is no outline: only the text). `validate` sets it by itself |
| `caption` | `ReactNode \| { normal?: ReactNode; error?: ReactNode }` | — | The text under the control: one text, or an object by status (`{ normal: "You can change it later", error: "Choose one" }`). It is the same prop as the caption of a field |
| `readOnly` | `boolean` | `false` | Prevents choosing another radio |
| `required` | `boolean` | `false` | A radio must be chosen before the form is sent |
| `size` | `'sm' \| 'md'` | `'md'` | sm is a 20px control with a 14px label; md is 24px with a 16px label |
| `motion` | `'off' \| 'basic' \| 'enhanced'` | `theme` | Animations: off, basic (the state changes at once), or enhanced (the check mark is drawn, the box and the dot pop); by default the Animations setting of the theme |
| `disabled` | `boolean` | `false` | Disables every radio of the group |
| `name` | `string` | — | The name of the control in the data of a form (and the key of its server error in `Form errors`) |
| `form` | `string` | — | The id of the form that owns the control, when it stands outside of it |
| `id` | `string` | — | The id of the hidden input |
| `inputRef` | `Ref<HTMLInputElement>` | — | Ref to the hidden input |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |
| `className` | `string` | — | Extra class on the wrapper (merged) |
| `ref` | `Ref<HTMLDivElement>` | — | Ref to the group (`<div role="radiogroup">`) |

## Examples

- Locked
- States
- With Caption
- With Error

Live page: https://baseuikit.vercel.app/#/components/radio
