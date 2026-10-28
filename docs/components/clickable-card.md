# Clickable Card

A card that acts as one link or button.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | — | Accessible name |
| `onClick` | `(event) => void` | — | Click handler |
| `href` | `string` | — | Renders a link |
| `disabled` | `boolean` | `false` | Disables the card |
| `variant` | `'default' \| 'transparent' \| 'muted' \| 'blue' \| 'green' \| 'orange' \| 'pink' \| 'red'` | `'default'` | Background |
| `padding` | `number` | `4` | Inner padding in gaps (1 gap = 4px), a step of the spacing scale: 4 is 16px |
| `elevation` | `'none' \| 'low' \| 'med' \| 'high'` | `'none'` | Shadow depth |
| `width` | `number \| string` | — | Number is px |
| `height` | `number \| string` | — | Number is px |
| `maxWidth` | `number \| string` | — | Number is px |
| `children` | `ReactNode` | — | Card content |

## Examples

- Nested Action

Live page: https://baseuikit.vercel.app/#/components/clickable-card
