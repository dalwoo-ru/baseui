# Checkbox Group

A group of checkboxes: the value is an array of the checked `value`s. An error is a message under the group (`status="error"` and a `caption`); the boxes do not turn red

A list of checkboxes with a title, a caption, an error and nested subgroups with a parent checkbox

## Usage

**Do**

- Keep it to 3–7 options; beyond that use Select Input with `multiple`
- Give the group a label that says what the choices are: "Export formats", not "Options"

**Don't**

- Use it when only one thing can be chosen: use RadioGroup

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | — | Group title |
| `options` | `Array<{ value: string; label: ReactNode; disabled?: boolean }>` | — | The checkboxes of the group |
| `value` | `string[]` | — | Checked values (controlled) |
| `defaultValue` | `string[]` | `[]` | Initially checked values (uncontrolled) |
| `onValueChange` | `(value: string[], details: { reason: string; event?: Event }) => void` | — | Called with the new array of checked values |
| `onOptionChange` | `(option, checked: boolean, details: { reason: string; event?: Event }) => void` | — | Called for the changed option together with `onValueChange`, with its new state; not for a click on `parent` |
| `parent` | `ReactNode` | — | Label of a parent “select all” checkbox. It toggles all options, shows the mixed state on a partial selection and indents the options. It is not part of the value |
| `status` | `'error'` | — | The state of the control: `error` marks it invalid for a screen reader and shows the caption as an error (there is no outline: only the text). `validate` sets it by itself |
| `caption` | `ReactNode \| { normal?: ReactNode; error?: ReactNode }` | — | The text under the control: one text, or an object by status (`{ normal: "You can change it later", error: "Choose one" }`). It is the same prop as the caption of a field |
| `size` | `'sm' \| 'md'` | `'md'` | sm is a 20px control with a 14px label; md is 24px with a 16px label |
| `motion` | `'off' \| 'basic' \| 'enhanced'` | `theme` | Animations: off, basic (the state changes at once), or enhanced (the check mark is drawn, the box and the dot pop); by default the Animations setting of the theme |
| `disabled` | `boolean` | `false` | Disables every checkbox of the group |
| `name` | `string` | — | The name of the control in the data of a form (and the key of its server error in `Form errors`) |
| `form` | `string` | — | The id of the form that owns the control, when it stands outside of it |
| `id` | `string` | — | id of the outer container, for example to scroll to the error of the whole group |
| `inputRef` | `Ref<HTMLInputElement>` | — | Ref to the hidden input |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |
| `className` | `string` | — | Extra class on the wrapper (merged) |
| `ref` | `Ref<HTMLDivElement>` | — | Ref to the group (`<div role="group">`) |

## Examples

- Subgroup
- With Caption
- With Error

Live page: https://baseuikit.vercel.app/#/components/checkbox-group
