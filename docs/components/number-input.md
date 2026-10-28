# Number Input

A text input for numbers.

## Usage

**Do**

- Set `min`, `max` and `step` to guide toward valid values.
- Show the unit.

**Don't**

- Use it for free text that has numbers in it: use TextField.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number \| string` | — | Value |
| `defaultValue` | `number` | — | Initial value |
| `onValueChange` | `(value: number \| string) => void` | — | Called when the value changes |
| `min` | `number` | — | Minimum |
| `max` | `number` | — | Maximum. |
| `step` | `number` | `1` | Step. |
| `label` | `string` | — | Floating label |
| `size` | `'sm' \| 'md'` | — | Input size (same as Text Input) |

Live page: https://baseuikit.vercel.app/#/components/number-input
