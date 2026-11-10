# Slider

Selects a number in a range, or with `range` two numbers: a lower and an upper bound

## Usage

**Do**

- Give it a label
- Show the value with its unit ("$50", "75%")
- Use `range` to choose from and to

**Don't**

- Use it to enter an exact number: use Number Input
- Give it so large a step that only a few positions exist: use SegmentedControl

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `range` | `boolean` | `false` | Two thumbs: `value` and `defaultValue` are `[low, high]` and `onValueChange` gets the pair. Built on the Base UI Slider |
| `value` | `number \| [number, number]` | — | Value; a pair with `range` |
| `defaultValue` | `number \| [number, number]` | `0` | Initial value; with `range` a pair, [25, 75] by default |
| `onValueChange` | `(value: number \| [number, number], details: { reason: string; event?: Event }) => void` | — | Called when the value changes |
| `min` | `number` | `0` | Minimum |
| `max` | `number` | `100` | Maximum |
| `step` | `number` | `1` | Step |
| `largeStep` | `number` | `10` | Step with Shift held, and of Page Up and Page Down |
| `format` | `Intl.NumberFormatOptions` | — | How the number is written for a person: the options of `Intl.NumberFormat` (`{ style: "currency", currency: "USD" }`, `{ style: "percent" }`, `{ style: "unit", unit: "kilogram" }`) |
| `locale` | `Intl.LocalesArgument` | `the locale of the browser` | The locale of the number format |
| `minStepsBetweenValues` | `number` | `0` | Range only: the least number of steps between the two thumbs |
| `label` | `ReactNode` | — | Label above the track |
| `showValue` | `boolean` | `false` | Show the current value; a range shows "lower – upper" |
| `thumbLabels` | `[string, string]` | `['Minimum', 'Maximum']` | Range only: accessible names of the two thumbs |
| `onValueCommitted` | `(value: number \| [number, number]) => void` | — | Called when the person lets go of the thumb or the key, with the final value (`onValueChange` is called all the way) |
| `status` | `'error'` | — | The state of the control: `error` marks it invalid for a screen reader and shows the caption as an error (there is no outline: only the text). `validate` sets it by itself |
| `caption` | `ReactNode \| { normal?: ReactNode; error?: ReactNode }` | — | The text under the control: one text, or an object by status (`{ normal: "You can change it later", error: "Choose one" }`). It is the same prop as the caption of a field |
| `disabled` | `boolean` | `false` | Disabled state |
| `name` | `string` | — | The name of the control in the data of a form (and the key of its server error in `Form errors`) |
| `form` | `string` | — | The id of the form that owns the control, when it stands outside of it |
| `id` | `string` | — | The id of the hidden input |
| `inputRef` | `Ref<HTMLInputElement>` | — | Ref to the hidden input |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |

## Examples

- Format
- Minimum Gap
- Range
- Range Disabled

Live page: https://baseuikit.vercel.app/#/components/slider
