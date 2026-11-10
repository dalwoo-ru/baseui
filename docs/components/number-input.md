# Number Input

A text input for numbers: a minus button first, the number in the middle, a plus button last. It takes the props of the Text Input (variant, status, caption, prefix, suffix, labelPlacement, placeholder, size, textSize)

## Usage

**Do**

- Set `min`, `max` and `step` to guide toward valid values
- Show the unit

**Don't**

- Use it for free text that has numbers in it: use Text Input

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number \| string` | — | Value |
| `defaultValue` | `number` | — | Initial value |
| `onValueChange` | `(value: number \| string, details: { reason: string; event?: Event }) => void` | — | Called when the value changes |
| `min` | `number` | — | Minimum |
| `max` | `number` | — | Maximum |
| `step` | `number` | `1` | Step of the buttons and of the arrow keys |
| `smallStep` | `number` | `0.1` | Step with Alt held |
| `largeStep` | `number` | `10` | Step with Shift held, and of Page Up and Page Down |
| `format` | `Intl.NumberFormatOptions` | — | How the number is written for a person: the options of `Intl.NumberFormat` (`{ style: "currency", currency: "USD" }`, `{ style: "percent" }`, `{ style: "unit", unit: "kilogram" }`) |
| `locale` | `Intl.LocalesArgument` | `the locale of the browser` | The locale of the number format |
| `onValueCommitted` | `(value: number \| null) => void` | — | Called when the change is done: the focus leaves the field with another number, or a button is pressed (`onValueChange` is called on every key) |
| `name` | `string` | — | The name of the number in the data of a form (with `format` a hidden input carries the plain number) |
| `label` | `string` | — | Text above the field, outside of it, semi-bold (the field hugs its content). Without it pass `aria-label` |
| `size` | `'sm' \| 'md'` | — | Input size (same as Text Input): the buttons are 36px in md and 32px in sm |
| `textSize` | `14 \| 16` | — | The text size in px, apart from the height (the same prop as the Button has): a 48px field with 16px text. Without it the text follows `size` (or the ControlRow: 16, and 14 in the sm row). An inside label has the size of the text until the field is in focus or has a value, then it is one step smaller |
| `validate` | `(value: number \| null) => string \| string[] \| null \| undefined` | — | Checks the number (null while the field is empty) and returns the message when it is wrong; the other validation props are those of the Text Input |
| `disabled` | `boolean` | `false` | Disabled state of the field and of its buttons |
| `loading` | `boolean` | `false` | Loading state of the field (the buttons are off) |
| `readOnly` | `boolean` | `false` | The value can be read and copied but not changed: the buttons and the arrow keys are off |

## Examples

- Format

Live page: https://baseuikit.vercel.app/#/components/number-input
