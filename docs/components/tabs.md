# Tabs

Switches between related views

## Usage

**Do**

- Use tabs to move between views of the same thing, with short labels
- Order the page: what is true for the whole page, then the tabs, then the heading and the content of the tab, all inside its `TabPanel`
- Use a counter or a badge for what is waiting in a tab

**Don't**

- Change the title, the lead or anything above the tablist when a tab is pressed (D17)
- Drive content outside `TabPanel` with the value of the tabs: Tabs warns when it has no panel
- Use tabs for actions, or for the steps of a form
- Hide critical content in a tab nobody opens

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | Selected tab |
| `defaultValue` | `string` | — | Initially selected tab |
| `onValueChange` | `(value: string) => void` | — | Called when the selected tab changes |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Tab size: the label goes from 16 to 28px (Figma Small to Extra Large) |
| `showIcon` | `boolean` | `true` | Show the tab icons |
| `showCounter` | `boolean` | `true` | Show the tab counters |
| `showBadge` | `boolean` | `true` | Show the tab badges |
| `motion` | `'off' \| 'basic' \| 'enhanced'` | `theme` | Animations of this row: off, basic, or enhanced (the underline slides to the selected tab and nudges toward the hovered one); by default the Animations setting of the theme |
| `label` | `string` | — | Accessible name |

## Examples

- Single Tab
- Sizes
- Slide

Live page: https://baseuikit.vercel.app/#/components/tabs
