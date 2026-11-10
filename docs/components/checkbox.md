# Checkbox

A box that turns one option on or off, with an optional label. The caption is text under the box; an error has no outline: only the text

A box that turns one option on or off

## Usage

**Do**

- Use it for an independent yes or no, or an option in a form
- Write the label as the statement that is true when checked

**Don't**

- Use one when only one choice is possible: use Radio

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | — | Text label to the right of the checkbox. Without it pass `aria-label` or `aria-labelledby` |
| `size` | `'sm' \| 'md'` | `'md'` | sm is a 20px control with a 14px label; md is 24px with a 16px label |
| `motion` | `'off' \| 'basic' \| 'enhanced'` | `theme` | Animations: off, basic (the state changes at once), or enhanced (the check mark is drawn, the box and the dot pop); by default the Animations setting of the theme |
| `checked` | `boolean` | — | Checked state (controlled) |
| `defaultChecked` | `boolean` | `false` | Initial state (uncontrolled) |
| `onCheckedChange` | `(checked: boolean, event) => void` | — | Called when the state changes |
| `indeterminate` | `boolean` | `false` | A mixed state, drawn as a dash |
| `disabled` | `boolean` | `false` | Disabled state |
| `readOnly` | `boolean` | `false` | The state cannot be changed |
| `required` | `boolean` | `false` | Required in a form |
| `value` | `string` | — | Value submitted when the box is checked |
| `uncheckedValue` | `string` | — | Value submitted when the box is not checked (nothing is submitted by default) |
| `name` | `string` | — | The name of the control in the data of a form (and the key of its server error in `Form errors`) |
| `form` | `string` | — | The id of the form that owns the control, when it stands outside of it |
| `id` | `string` | — | The id of the hidden input |
| `inputRef` | `Ref<HTMLInputElement>` | — | Ref to the hidden input |
| `status` | `'error'` | — | The state of the control: `error` marks it invalid for a screen reader and shows the caption as an error (there is no outline: only the text). `validate` sets it by itself |
| `caption` | `ReactNode \| { normal?: ReactNode; error?: ReactNode }` | — | The text under the control: one text, or an object by status (`{ normal: "You can change it later", error: "Choose one" }`). It is the same prop as the caption of a field |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |
| `className` | `string` | — | Extra class on the wrapper (merged) |
| `ref` | `Ref<HTMLElement>` | — | Ref to the box (a `span role="checkbox"`) |

## Examples

- States
- With Error
- With Label

Live page: https://baseuikit.vercel.app/#/components/checkbox
