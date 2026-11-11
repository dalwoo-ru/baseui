# Autocomplete Input

A field of free text that suggests as you type: the Base UI Autocomplete in the shared field shell. The value is the text that the person writes (a search, a city, a tag), and the suggestions only help to write it. A choice from a list is the Combobox Input, which takes only its options. The suggestions stay under the field on a phone too. Part of the text field family: `size`, `textSize` and the label are those of the Text Input

A field of free text that suggests as you type

## Usage

**Do**

- Use it for text that the person writes freely and that you can help with suggestions: a search, an address, a tag
- For a search that the server does, set `filter={null}`, give `options` from the answer and set `searching` while it runs
- Say in the label or the placeholder what can be written

**Don't**

- Use it to choose one of a fixed list when the value must be one of them: use Combobox Input
- Use it for a search of the whole site: use Search Input

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `Array<string \| { value: string; label?: ReactNode; details?: ReactNode; icon?: ReactNode; avatar?: ReactNode; disabled?: boolean }>` | `[]` | The suggestions: a text, or an object whose `value` is the text that fills the field and whose `label` is what the list draws. Without `filter` the list shows the ones that contain what is typed |
| `mode` | `'list' \| 'both' \| 'inline' \| 'none'` | `'list'` | `list` suggests in a list and the field keeps the text; `both` also fills the field with the highlighted suggestion (the rest selected); `inline` fills the field with it and does not open a list; `none` does neither: the list only follows the text |
| `filter` | `((item: string, query: string) => boolean) \| null` | — | Decides which suggestions show for the text. The default shows the ones that contain it; `null` shows `options` as they are (a search that the server does: set `options` from the answer and `searching` while it runs) |
| `limit` | `number` | — | The most suggestions to show (all by default) |
| `autoHighlight` | `boolean \| 'always'` | `false` | Highlights the first suggestion while the person types, so Enter takes it |
| `openOnInputClick` | `boolean` | `false` | Opens the list when the field is clicked (it opens when the person types by default) |
| `emptyText` | `string` | `'No suggestions'` | What the list says when nothing matches |
| `searching` | `boolean` | `false` | The list says `searchingText` instead of `emptyText` while a search runs |
| `searchingText` | `string` | `'Searching'` | What the list says while `searching` |
| `placeholder` | `string` | — | A hint of what to type, apart from the label. With an inside label it shows in gray under the floated label when the field is in focus and empty; with an outside label or none it shows before the focus, and in focus until the first character |
| `prefix` | `ReactNode` | — | Prefix before the text |
| `suffix` | `ReactNode` | — | Suffix after the text |
| `startIcon` | `ReactNode` | — | Icon at the start of the field (24px) |
| `variant` | `'standard' \| 'ghost'` | `'standard'` | Visual variant: `standard` has a background (the main one), `ghost` has none |
| `size` | `'sm' \| 'md'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text |
| `textSize` | `14 \| 16` | — | The text size in px, apart from the height (the same prop as the Button has): a 48px field with 16px text. Without it the text follows `size` (or the ControlRow: 16, and 14 in the sm row). An inside label has the size of the text until the field is in focus or has a value, then it is one step smaller |
| `label` | `ReactNode` | — | The name of the field; see `labelPlacement` |
| `labelPlacement` | `'inside' \| 'outside' \| 'inline' \| 'none'` | `'inside'` | Where the label stands: `inside` is in the box and floats (it has the size of the text, and goes up one step smaller when the field is in focus or has a value); `outside` is a semi-bold title above the box; `inline` is the label written in the line of the field, where a placeholder is, with no float: it goes when something is typed (a text `label`; the `placeholder` is not shown then); `none` has no visible label (a string `label` is then the accessible name of the field) |
| `status` | `'error' \| 'warning' \| 'success'` | — | Validation status of the field |
| `caption` | `ReactNode \| { normal?: ReactNode; error?: ReactNode; warning?: ReactNode; success?: ReactNode }` | — | The text under the field: one text, or an object by status |
| `disabled` | `boolean` | `false` | Disabled state |
| `loading` | `boolean` | `false` | Loading state: a skeleton instead of the content, the field is blocked |
| `readOnly` | `boolean` | `false` | The text can be read and copied but not changed |
| `validate` | `(value) => string \| string[] \| null \| undefined \| Promise<string \| string[] \| null \| undefined>` | — | Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again |
| `validationDebounceTime` | `number` | `0` | Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`) |
| `value` | `string` | — | The text (controlled) |
| `defaultValue` | `string` | `''` | The initial text (uncontrolled) |
| `onValueChange` | `(value: string, details: { reason: string; event: Event }) => void` | — | Called with the text on every change (typed, or filled by a suggestion) |
| `onOpenChange` | `(open: boolean, details) => void` | — | Called when the list opens or closes |
| `name` | `string` | — | The name of the field in the data of a form |
| `required` | `boolean` | `false` | The text is needed before the form is sent |
| `id` | `string` | — | The id of the input (for a label of your own) |
| `onBlur` | `(event) => void` | — | Called when the focus leaves the field |
| `className` | `string` | — | Extra class on the outer wrapper (merged) |
| `ref` | `Ref<HTMLInputElement>` | — | Ref to the input element itself |

## Examples

- Modes
- Objects
- Remote Search
- Validation

Live page: https://baseuikit.vercel.app/#/components/autocomplete-input
