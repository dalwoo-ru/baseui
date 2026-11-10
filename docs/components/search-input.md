# Search Input

A search field, always the same one: a Text Input with no visible label, a placeholder, the search icon and a clear button. Use it for every search

A search field, always the same one: no visible label, a placeholder, the search icon and a clear button

## Usage

**Do**

- Use it for every search: it is always the same field, with the search icon and a clear button
- Give it a placeholder that says what can be found ("Search games, offers and sellers"): it has no visible label, so the placeholder is its only hint

**Don't**

- Draw another magnifier, add a floating label, or a search button next to it unless the search is slow or needs a confirmation
- Make a search from a Text Input

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Search'` | The accessible name of the field (it is not drawn); also the placeholder when there is none |
| `placeholder` | `string` | — | The hint of what can be found ("Search games, offers and sellers"); by default the label |
| `actionLabel` | `string` | `'Clear search'` | The accessible name of the clear button |
| `startIcon` | `ReactNode` | — | Another icon at the start; by default the search icon at 24px |
| `size` | `'sm' \| 'md'` | `'md'` | Size: md is 56px with 16px text, sm is 48px with 14px text |
| `textSize` | `14 \| 16` | — | The text size in px, apart from the height |
| `variant` | `'standard' \| 'ghost'` | `'standard'` | Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar) |
| `value` | `string` | — | Value (controlled) |
| `defaultValue` | `string` | — | Initial value (uncontrolled) |
| `onChange` | `(event) => void` | — | Called on every change |
| `onClear` | `() => void` | — | Called after the field is cleared with the × button |
| `loading` | `boolean` | `false` | Loading state: a skeleton instead of the content, input is blocked |
| `disabled` | `boolean` | `false` | Disabled state |
| `className` | `string` | — | Extra class on the outer wrapper (merged) |
| `ref` | `Ref<HTMLInputElement>` | — | Ref to the input element itself |

## Examples

- Placeholder
- Sizes

Live page: https://baseuikit.vercel.app/#/components/search-input
