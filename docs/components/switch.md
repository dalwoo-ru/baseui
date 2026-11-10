# Switch

An instant on/off of an independent setting: a track, a thumb and an optional label. Several switches are independent boolean fields; to choose N of M use a Checkbox Group

A control that turns a setting on or off immediately

## Usage

**Do**

- Use it for a setting that applies at once, with no save
- Give it a short label that names the setting

**Don't**

- Use it for an option that needs a form to be submitted: use Checkbox
- Use it for more than on and off

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | — | Text label to the right of the switch. Without it pass `aria-label` or `aria-labelledby` |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size: the track is 32×20, 40×24 or 48×28, the thumb a circle 4px from the edge |
| `shape` | `'rounded' \| 'full'` | `'full'` | full (default) is the classic switch: a full rounded track and a round thumb; rounded gives a rounded rectangle and an oval thumb |
| `checked` | `boolean` | — | Checked state (controlled) |
| `defaultChecked` | `boolean` | `false` | Initial state (uncontrolled) |
| `onCheckedChange` | `(checked: boolean, event) => void` | — | Called when the state changes |
| `disabled` | `boolean` | `false` | Disabled state |
| `readOnly` | `boolean` | `false` | The state cannot be changed |
| `required` | `boolean` | `false` | Required in a form |
| `value` | `string` | — | Value submitted when the switch is on |
| `uncheckedValue` | `string` | — | Value submitted when the switch is off (nothing is submitted by default) |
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
| `ref` | `Ref<HTMLElement>` | — | Ref to the track (a `span role="switch"`) |

## Examples

- States
- With Error
- With Label

Live page: https://baseuikit.vercel.app/#/components/switch
