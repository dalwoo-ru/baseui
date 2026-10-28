# Layout

A flex container with a consistent gap.

Containers that arrange content with consistent spacing.

## Usage

**Do**

- Use `gap` for the space between items, never margins on the children.
- Let items flow with `wrap` when they do not fit.

**Don't**

- Nest stacks inside stacks to get a grid: use Grid.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `direction` | `'row' \| 'column'` | `'column'` | Main axis |
| `gap` | `number` | `4` | Gap in gaps (1 gap = 4px), a step of the spacing scale: 4 is 16px |
| `align` | `'start' \| 'center' \| 'end' \| 'stretch' \| 'baseline'` | — | Cross-axis alignment |
| `justify` | `'start' \| 'center' \| 'end' \| 'between' \| 'around'` | — | Main-axis distribution |
| `wrap` | `boolean` | `false` | Allow items to wrap |
| `as` | `ElementType` | `'div'` | HTML tag |

## Examples

- Horizontal Stack
- Vertical Stack

Live page: https://baseuikit.vercel.app/#/components/layout
