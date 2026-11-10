# Dropdown

A menu of options that opens from any trigger. Below 768px it is a bottom sheet, as the list of a Select Input is. Above, it opens over the page (drawn in the body, flipped and kept on screen), so it never pushes the content or gets clipped by a scrolling container. It stands alone: Select Input and Combobox Input draw their lists with the same items, groups and dividers

The list that opens under a Select Input or a Combobox Input

## Usage

**Do**

- Keep items short and about an action
- Group related items in sections when there are many
- Leave the sheet on a phone: below 768px the options open as a bottom sheet, as the list of a Select Input does

**Don't**

- Use a menu for navigation
- Put more than 10–12 items in one menu without sections

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `ReactElement \| ((props: Record<string, any>) => ReactElement)` | — | What opens the menu: an element (it gets the open handler and the ARIA attributes) or a render function that receives the trigger props. Default: an Open button |
| `options` | `Array<{ value: string; label: ReactNode; details?: ReactNode; icon?: ReactNode; avatar?: ReactNode; subitem?: boolean; disabled?: boolean } \| { type: 'group'; label: ReactNode } \| { type: 'divider' }>` | — | Items, group titles and dividers |
| `value` | `string \| string[] \| null` | — | Selected value, or the values when `multiple` (controlled) |
| `defaultValue` | `string \| string[] \| null` | — | Initial selection (uncontrolled) |
| `onValueChange` | `(value, details: { reason: string; event?: Event }) => void` | — | Called when the selection changes |
| `multiple` | `boolean` | `false` | Several items can be selected; the menu stays open |
| `selectAll` | `boolean` | `false` | Multiple only: a "Select all" / "Remove all" row above the items |
| `selectable` | `boolean` | `true` | Whether the list shows what is chosen: a check mark column is reserved at the end of every row. false for a menu of actions: no column, so the details of a row stand at the right edge |
| `open` | `boolean` | — | Open state (controlled) |
| `defaultOpen` | `boolean` | `false` | Initially open |
| `onOpenChange` | `(open: boolean, details: { reason: string; event?: Event }) => void` | — | Called when it opens or closes |
| `placement` | `'bottom-start' \| 'bottom-end' \| 'top-start' \| 'top-end'` | `'bottom-start'` | Where the menu appears |
| `panelClassName` | `string` | — | A class for the list that opens (it is not inside the root, so the class of the root does not reach it) |
| `size` | `'sm' \| 'md'` | `'md'` | Item size: sm (40px items) or md (48px). Set it to the size of the field or button the menu opens from; Select Input and Combobox Input do it by themselves |
| `label` | `string` | — | Accessible name of the menu |
| `motion` | `'off' \| 'basic' \| 'enhanced'` | `theme` | Animation of opening and closing: off, basic (a quick fade), or enhanced (the menu grows from its trigger, and it plays out when it closes); by default the Animations setting of the theme |
| `glass` | `boolean` | `theme` | Translucent, blurred menu; true or false overrides the Glass setting of the theme |
| `sheet` | `boolean` | `true` | Below 768px the options open as a bottom sheet (the same as the list of a Select Input), not as a menu over the page; false keeps the menu on a phone too |

## Examples

- Groups
- Icons
- Multiple

Live page: https://baseuikit.vercel.app/#/components/dropdown
