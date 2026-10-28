# Breadcrumbs

Links that show where the user is in a hierarchy.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `Array<{ label: ReactNode; href?: string; onClick?: () => void }>` | — | Breadcrumb items in order |
| `showCurrent` | `boolean` | `true` | Show the current page, the last item. Off, the trail ends at its parent |
| `label` | `string` | `'Breadcrumbs'` | Accessible name |

## Examples

- Item
- Without Current

Live page: https://baseuikit.vercel.app/#/components/breadcrumbs
