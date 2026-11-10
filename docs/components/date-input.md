# Date Input

A date field. It opens the calendar in a popover, and in a Dialog sheet on small screens. The field is a Text Input, so its size, variant, label and status come from Text Input

A date field that opens the calendar in a popover or, on a phone, in a dialog; a single date or a range

## Usage

**Do**

- Give it a label that says which date is meant
- Limit the dates with `min` and `max` when only some are valid

**Don't**

- Hide the label without context that makes the field obvious
- Use it for free text that is not a date

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `ISODateString \| { start, end } \| null` | — | Selected date or range (controlled) |
| `defaultValue` | `ISODateString \| { start, end } \| null` | — | Initial selection (uncontrolled) |
| `onValueChange` | `(value, details: { reason: string; event?: Event }) => void` | — | Called when a date (or a complete range) is chosen |
| `mode` | `'single' \| 'range'` | `'single'` | One date or a range of two |
| `label` | `string` | `'Date'` | Accessible name and label of the field; with `appearance="token"` the text of the chip while nothing is chosen |
| `validate` | `(value: string \| { start: string; end?: string } \| null) => string \| string[] \| null \| undefined` | — | Checks the selected date (or range) and returns the message when it is wrong; the field shows it. The other validation props are those of the Text Input |
| `appearance` | `'field' \| 'token'` | `'field'` | The trigger: a field with the calendar icon and a chevron, or a chip with the date (or the label) and a chevron, selected once a date is chosen, for a row of chips |
| `presentation` | `'auto' \| 'popover' \| 'dialog'` | `'auto'` | Where the calendar opens: auto uses the dialog below 768px |
| `confirmLabel` | `string` | `'Apply'` | Dialog apply button text |
| `cancelLabel` | `string` | `'Cancel'` | Dialog cancel button text |
| `min` | `ISODateString` | — | Earliest selectable date |
| `max` | `ISODateString` | — | Latest selectable date |
| `dateConstraints` | `Array<(date: Date) => boolean>` | — | Custom rules: a date is selectable when every function returns true |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 'sun' \| 'mon' \| 'tue' \| 'wed' \| 'thu' \| 'fri' \| 'sat'` | `0` | First day of the week |
| `locale` | `string` | — | BCP 47 locale for names and the formatted value |
| `variant` | `'standard' \| 'ghost'` | `'standard'` | Visual variant: `standard` has a background (the main one), `ghost` has none (specific scenarios, for example a chat) |
| `size` | `'sm' \| 'md'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text |
| `caption` | `ReactNode \| { normal?: ReactNode; error?: ReactNode; warning?: ReactNode; success?: ReactNode }` | — | The only text under the field: a gray hint, and with `status` a colored message. One text, or an object by status (`{ normal: "We send the receipt here", error: "Enter an email" }`): the field shows the one of its status, and `normal` where a status has none. There is no caption prop for each status |
| `status` | `'error' \| 'warning' \| 'success'` | — | Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green. A field with no status is normal; `disabled` and `loading` are their own props. With `validate` the field sets `error` itself |
| `disabled` | `boolean` | `false` | Disabled state |
| `loading` | `boolean` | `false` | Loading state: a skeleton instead of the content, input is blocked |

## Examples

- In Dialog
- Range Value

Live page: https://baseuikit.vercel.app/#/components/date-input
