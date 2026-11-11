# Combobox Input

A field to choose from a list that you filter by typing: the Base UI Combobox in the shared field shell. The value is always one of the options; a field of free text with suggestions is the Autocomplete Input. The typed text and the selected value are separate states. Below 768px the list is a bottom sheet with a search. Part of the text field family (Text Input, Number Input, Select Input, Combobox Input): they share the field shell, so `size`, `text` and the label (always one step smaller than the text) are the same in all of them

A field to choose from a list that you can filter by typing

## Usage

**Do**

- Use it to choose one (or several) of a long list that you filter by typing
- Keep the typed text and the chosen value as separate things

**Don't**

- Use it for a short fixed list: use Select Input
- Use it for free text with suggestions (a search, a city, a tag): use Autocomplete Input
- Place several of them side by side without clear labels

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `Array<{ value: string; label: ReactNode; details?: ReactNode; icon?: ReactNode; avatar?: ReactNode; subitem?: boolean; disabled?: boolean }>` | — | Options |
| `value` | `string \| string[] \| null` | — | Selected value, or the values when `multiple` (controlled) |
| `defaultValue` | `string \| string[] \| null` | — | Initial selection (uncontrolled) |
| `onValueChange` | `(value, details: { reason: string; event?: Event }) => void` | — | Called when the selection changes |
| `id` | `string` | — | The id of the input (for a label of your own) |
| `onBlur` | `(event) => void` | — | Called when the focus leaves the field |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |
| `label` | `ReactNode` | — | Field label (a single field only; a multiple field shows tokens) |
| `placeholder` | `string` | — | A hint of what to type, apart from the label. With an inside label it shows in gray under the floated label when the field is in focus and empty; with an outside label or none it shows before the focus, and in focus until the first character |
| `labelPlacement` | `'inside' \| 'outside' \| 'inline' \| 'none'` | `'inside'` | Where the label stands: `inside` is in the box and floats (it has the size of the text, and goes up one step smaller when the field is in focus or has a value); `outside` is a semi-bold title above the box; `inline` is the label written in the line of the field, where a placeholder is, with no float: it goes when something is typed (a text `label`; the `placeholder` is not shown then); `none` has no visible label (a string `label` is then the accessible name of the field) |
| `variant` | `'standard' \| 'ghost'` | `'standard'` | Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar) |
| `size` | `'sm' \| 'md'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text; the list follows it |
| `textSize` | `14 \| 16` | — | The text size in px, apart from the height (the same prop as the Button has): a 48px field with 16px text. Without it the text follows `size` (or the ControlRow: 16, and 14 in the sm row). An inside label has the size of the text until the field is in focus or has a value, then it is one step smaller |
| `caption` | `ReactNode` | — | The only text under the field: a gray hint, and with `status` a colored message |
| `status` | `'error' \| 'warning' \| 'success'` | — | Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green |
| `prefix` | `ReactNode` | — | Prefix before the value (a single field) |
| `suffix` | `ReactNode` | — | Suffix after the value (a single field) |
| `startIcon` | `ReactNode` | — | Icon at the start of the field (24px) |
| `multiple` | `boolean` | `false` | Several options can be selected |
| `multipleDisplay` | `'tokens' \| 'counter'` | `'tokens'` | How the selected values are shown in multiple mode |
| `selectAll` | `boolean` | `false` | Multiple only: a "Select all" / "Remove all" row above the options |
| `emptyText` | `ReactNode` | `'Nothing found'` | Content of the empty state after filtering |
| `disabled` | `boolean` | `false` | Disabled state |
| `loading` | `boolean` | `false` | Loading state: a skeleton instead of the content, input is blocked |
| `modal` | `boolean` | `true` | Block the page behind the open list |
| `open` | `boolean` | — | Open state (controlled) |
| `defaultOpen` | `boolean` | `false` | Initially open |
| `onOpenChange` | `(open: boolean, details) => void` | — | Called when the list opens or closes |
| `openOnInputClick` | `boolean` | `true` | Open the list when the input is clicked |
| `mobileDialogProps` | `Record<string, unknown>` | — | Settings of the Dialog used instead of the dropdown below 768px |
| `mobileSearchPlaceholder` | `string` | `'Type'` | Placeholder of the search input inside the sheet |
| `mobileSearchLabel` | `string` | `'Search'` | Accessible name of the search input inside the sheet |
| `className` | `string` | — | Extra class on the outer wrapper (merged) |
| `ref` | `Ref<HTMLInputElement>` | — | Ref to the visible search input |

## Examples

- Icon And Loading
- Mobile Sheet
- Multiple
- Opened
- States

Live page: https://baseuikit.vercel.app/#/components/combobox-input
