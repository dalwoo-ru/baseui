# Select Input

A field, or any element, that opens a list of options: the Base UI Select in the shared field shell. Single and multiple selection; below 768px the list is a bottom sheet. Part of the text field family (Text Input, Number Input, Select Input, Combobox Input): they share the field shell, so `size`, `text` and the label (always one step smaller than the text) are the same in all of them

A field, or any element, that opens a list of options

## Usage

**Do**

- Give it a visible label; a placeholder ("Choose a country") only when asked
- Group the options in sections when there are more than about 8
- Use `multiple` when several can be chosen

**Don't**

- Use it for a menu of actions: use Dropdown
- Use it for two options: use SegmentedControl or Radio
- Use it for yes or no: use Switch or Checkbox
- Put more than about 20 options in without sections: use Combobox Input

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `Array<{ value: string; label: ReactNode; details?: ReactNode; icon?: ReactNode; avatar?: ReactNode; subitem?: boolean; disabled?: boolean } \| { type: 'group'; label: ReactNode } \| { type: 'divider' }>` | — | Options, group titles and dividers |
| `value` | `string \| string[] \| null` | — | Selected value, or the values when `multiple` (controlled) |
| `defaultValue` | `string \| string[] \| null` | — | Initial selection (uncontrolled) |
| `onValueChange` | `(value, details: { reason: string; event?: Event }) => void` | — | Called when the selection changes |
| `onBlur` | `(event) => void` | — | Called when the focus leaves the field |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |
| `trigger` | `ReactNode` | — | Any element that opens the list: a button, an icon button or text. Without it the field itself is the trigger. A string becomes a plain button; an element gets the trigger props and a ref |
| `label` | `ReactNode` | — | Field label |
| `placeholder` | `string` | — | A hint of what to type, apart from the label. With an inside label it shows in gray under the floated label when the field is in focus and empty; with an outside label or none it shows before the focus, and in focus until the first character |
| `labelPlacement` | `'inside' \| 'outside' \| 'inline' \| 'none'` | `'inside'` | Where the label stands: `inside` is in the box and floats (it has the size of the text, and goes up one step smaller when the field is in focus or has a value); `outside` is a semi-bold title above the box; `inline` is the label written in the line of the field, where a placeholder is, with no float: it goes when something is typed (a text `label`; the `placeholder` is not shown then); `none` has no visible label (a string `label` is then the accessible name of the field) |
| `variant` | `'standard' \| 'ghost'` | `'standard'` | Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar) |
| `size` | `'sm' \| 'md'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text; the list follows it |
| `textSize` | `14 \| 16` | — | The text size in px, apart from the height (the same prop as the Button has): a 48px field with 16px text. Without it the text follows `size` (or the ControlRow: 16, and 14 in the sm row). An inside label has the size of the text until the field is in focus or has a value, then it is one step smaller |
| `caption` | `ReactNode` | — | The only text under the field: a gray hint, and with `status` a colored message |
| `status` | `'error' \| 'warning' \| 'success'` | — | Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green |
| `prefix` | `ReactNode` | — | Prefix before the value |
| `suffix` | `ReactNode` | — | Suffix after the value |
| `startIcon` | `ReactNode` | — | Icon at the start of the field (24px) |
| `multiple` | `boolean` | `false` | Several options can be selected; on a phone the sheet gets an Apply button |
| `selectAll` | `boolean` | `false` | Multiple only: a "Select all" / "Remove all" row above the options |
| `disabled` | `boolean` | `false` | Disabled state |
| `loading` | `boolean` | `false` | Loading state: a skeleton instead of the content, input is blocked |
| `modal` | `boolean` | `true` | Block the page behind the open list |
| `open` | `boolean` | — | Open state (controlled) |
| `defaultOpen` | `boolean` | `false` | Initially open |
| `onOpenChange` | `(open: boolean, details) => void` | — | Called when the list opens or closes |
| `mobileDialogProps` | `Record<string, unknown>` | — | Settings of the Dialog used instead of the dropdown below 768px |
| `className` | `string` | — | Extra class on the outer wrapper (merged) |
| `ref` | `Ref<HTMLButtonElement>` | — | Ref to the trigger button (`<button role="combobox">`) |

## Examples

- Icon And Loading
- Label And Placeholder
- Mobile Sheet
- Multiple
- Opened
- States

Live page: https://baseuikit.vercel.app/#/components/select-input
