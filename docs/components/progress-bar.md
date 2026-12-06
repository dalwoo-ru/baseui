# Progress Bar

A linear progress indicator

## Usage

**Do**

- Use a determinate bar when the amount of work is known, and an indeterminate one when it is not
- Set `status` by what the progress is: `neutral` or `accent` for plain progress, `success` for done, `warning` or `error` for trouble
- Use `sections` for a process with named steps, like a password strength or a step 2 of 4
- Give it a label

**Don't**

- Use it for an action that is instant
- Stack several bars for one operation: use one bar with a value
- Put text or icons inside the bar

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number \| null` | — | Progress from `min` to `max` (0 to 100 by default); without it, or with null, the bar is indeterminate: something is going on, and how much is not known |
| `min` | `number` | `0` | The value of an empty bar |
| `max` | `number` | `100` | The value of a full bar |
| `format` | `Intl.NumberFormatOptions` | — | How the number is written for a person: the options of `Intl.NumberFormat` (`{ style: "currency", currency: "USD" }`, `{ style: "percent" }`, `{ style: "unit", unit: "kilogram" }`) |
| `locale` | `Intl.LocalesArgument` | `the locale of the browser` | The locale of the number format |
| `getAriaValueText` | `(formatted: string, value: number) => string` | — | What a screen reader says for the value ("3 of 12 files"); by default the percent, or the formatted number with `format` |
| `size` | `'sm' \| 'md'` | `'md'` | Bar thickness |
| `status` | `'neutral' \| 'accent' \| 'success' \| 'warning' \| 'error'` | `'neutral'` | The state of the progress; it sets the color of the fill: `neutral` (the brand color) or `accent` for plain progress; `success`, `warning` or `error` only when the progress has that status (a quota that is nearly full, an upload that failed) |
| `sections` | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8` | `1` | Splits the bar into equal sections (1 to 8) with a gap; the value fills them one after another. Indeterminate bars are not split |
| `label` | `ReactNode` | — | Label above the bar |
| `showValue` | `boolean` | `false` | Show the value: the percent of the way, or the number as `format` writes it |

## Examples

- Statuses
- Format
- Indeterminate
- Sections

Live page: https://baseuikit.vercel.app/#/components/progress-bar
