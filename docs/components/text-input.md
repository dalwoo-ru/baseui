# Text Input

A single-line text field with a floating label, built on the Base UI Input. It is the text field: Number Input, Selector, Typeahead and Textarea are made of the same shell, so `size`, `textSize`, the label and the placeholder are the same in all of them. Several lines are the Textarea

A single-line text field with a floating label

## Usage

**Do**

- Name every field: an inside label (it floats), an outside title, or none with an accessible name
- Add a placeholder only when the person asks for it: with a label on, do not invent one. A field with no visible label (a search) has its placeholder as its only hint
- Explain a validation error in words, next to the field: "Email must include @", with `status="error"` and a caption
- Size the field to the expected input
- Mark as required only what is

**Don't**

- Use the placeholder in place of a label, or the label as a placeholder: they are two things
- Use a single-line field for long text: use the Textarea
- Mark every field as required

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'filled' \| 'standard'` | `'filled'` | Visual variant: `filled` has a background (the main one), `standard` has none (specific scenarios, for example a chat) |
| `size` | `'md' \| 'sm'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text |
| `textSize` | `14 \| 16` | — | The text size in px, apart from the height (the same prop as the Button has): a 48px field with 16px text. Without it the text follows `size` (or the ControlRow: 16, and 14 in the sm row). An inside label has the size of the text until the field is in focus or has a value, then it is one step smaller |
| `label` | `ReactNode` | — | The name of the field. Inside it has the size of the text and floats up one step smaller in focus or with a value; see `labelPlacement` |
| `labelPlacement` | `'inside' \| 'outside' \| 'none'` | `'inside'` | Where the label stands: `inside` is in the box (it has the size of the text, and floats up one step smaller when the field is in focus or has a value); `outside` is a semi-bold title above the box; `none` has no visible label (a string `label` is then the accessible name of the field). The label is not a placeholder |
| `placeholder` | `string` | — | A hint of what to type, apart from the label. With an inside label it shows in gray under the floated label when the field is in focus and empty; with an outside label or none it shows before the focus, and in focus until the first character |
| `caption` | `ReactNode` | — | The only text under the field: a gray hint, and with `status` a colored message. Swapping “hint → error” is up to the caller |
| `status` | `'error' \| 'warning' \| 'success'` | — | Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green |
| `loading` | `boolean` | `false` | Loading state: a skeleton instead of the content, input is blocked |
| `clearable` | `boolean` | `true unless the field has an `action`, a password toggle or is read-only` | Clear button (×): shown while the field is in focus and has a character, never out of focus. Set it to false to switch it off, or to true to have it with an action or on several lines |
| `onClear` | `() => void` | — | Called after the field is cleared with the × button. The field clears the value itself (an ordinary onChange with an empty value fires too) |
| `startIcon` | `ReactNode` | — | Icon at the start of the field (24px) |
| `action` | `ReactNode` | — | A custom action at the end of the field (any icon or button). Not shown where the action slot is taken: the visibility toggle of `type="password"` and the clear button |
| `actionLabel` | `string` | — | aria-label of the built-in action button (clear or password toggle); set it, or the button has no accessible name |
| `prefix` | `ReactNode` | — | Prefix before the value (for example a currency); visible on focus or value |
| `suffix` | `ReactNode` | — | Suffix after the value; visible on focus or value |
| `value` | `string` | — | Value (controlled) |
| `defaultValue` | `string` | — | Initial value (uncontrolled) |
| `onChange` | `(event) => void` | — | Called on every change |
| `type` | `string` | `'text'` | Input type; `password` adds the visibility toggle; `search` makes a search field: no visible label (the label, "Search" by default, is its accessible name and the default placeholder), the icon is SearchSm at 24px and the clear button is on |
| `disabled` | `boolean` | `false` | Disabled state |
| `className` | `string` | — | Extra class on the outer wrapper (merged) |
| `ref` | `Ref<HTMLInputElement>` | — | Ref to the input element itself |

## Examples

- Actions
- Caption
- Label And Placeholder
- Outside Label
- Prefix Suffix
- Search
- Sizes
- States
- Types
- With Icon

Live page: https://baseuikit.vercel.app/#/components/text-input
