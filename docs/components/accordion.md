# Accordion

Sections that expand and collapse, one open at a time or several: each is an island on the secondary background with its content inside it (a set of them is islands 8px apart, no dividers)

## Usage

**Do**

- Give the header a name that says what it opens
- Start it open when the content is needed on the first view
- Use single mode for settings and FAQ, where one section is open at a time, and multiple mode when people compare sections

**Don't**

- Hide required or critical content in it
- Nest accordions more than two levels
- Use one for a single short paragraph: show the text
- Wrap each section in a Card and also add dividers: pick one

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `Array<{ value: string; title: ReactNode; content: ReactNode; disabled?: boolean }>` | — | The sections of a set; without it the component is one section made of `title` and `children` |
| `title` | `ReactNode` | — | The header of a single section |
| `children` | `ReactNode` | — | The content of a single section |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of the heading of every section: one below the heading of the page or of the section it belongs to (rule A9: no level is skipped) |
| `multiple` | `boolean` | `false` | Allow several open sections |
| `value` | `string[]` | — | The open sections of a set (controlled) |
| `defaultValue` | `string[]` | `[]` | The sections of a set that are open at first |
| `onValueChange` | `(value: string[], details: { reason: string; event?: Event }) => void` | — | Called when the open sections of a set change |
| `open` | `boolean` | — | Open state of a single section (controlled) |
| `defaultOpen` | `boolean` | `false` | A single section that is open at first |
| `onOpenChange` | `(open: boolean, details: { reason: string; event?: Event }) => void` | — | Called when a single section opens or closes |
| `disabled` | `boolean` | `false` | Prevent a single section from toggling |

## Examples

- Multiple
- Single

Live page: https://baseuikit.vercel.app/#/components/accordion
