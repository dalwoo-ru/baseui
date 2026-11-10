# Drawer

A panel that comes in from an edge of the screen, on the Base UI Drawer. It is swiped away with the finger or the pointer, and it can rest at several heights. It has the header, the content and the footer of the Dialog. Use it for a secondary task that keeps the page behind it in view (filters, the details of an item, a cart); a decision that needs an answer is the Dialog

A panel that comes in from an edge of the screen and is swiped away

## Usage

**Do**

- Use it for a secondary task that keeps the page behind it in view: filters, the details of an item, a cart
- Give it a title, and a primary action in the footer when it is a form
- Use `snapPoints` for a panel that is first a peek and then the whole screen (a map, a player)

**Don't**

- Use it for a decision that needs an answer: use Dialog or Alert Dialog
- Use it for a list of options or a menu of actions: use Select Input or Dropdown
- Put a drawer in a drawer

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `'bottom' \| 'top' \| 'left' \| 'right'` | `'bottom'` | The edge the drawer comes from, and the direction in which it is swiped away |
| `title` | `ReactNode` | — | The title of the drawer (also its accessible name) |
| `subtitle` | `ReactNode` | — | A line under the title; shown only with the title |
| `header` | `'close' \| 'title-only' \| false` | `'close'` | The header: with the close button, the title alone, or none (the title is then read by a screen reader only) |
| `grabber` | `boolean` | `true at the top and the bottom` | The small bar that says the drawer can be dragged |
| `swipeToOpen` | `boolean` | `false` | An invisible strip along its edge opens the drawer when the finger swipes from the edge in (a cart, a menu). The drawer then keeps being drawn while it is closed only as the strip, so give it an `open` that follows `onOpenChange` |
| `snapPoints` | `Array<number \| string>` | — | The heights at which the drawer rests when it is dragged: a number from 0 to 1 is a part of the screen, a number over 1 is px, a string takes `px` or `rem` (`"30rem"`). The largest is the open height, for example `["20rem", 1]` |
| `snapPoint` | `number \| string \| null` | — | The active snap point (controlled) |
| `defaultSnapPoint` | `number \| string \| null` | — | The snap point it opens at (uncontrolled) |
| `onSnapPointChange` | `(snapPoint: number \| string \| null, details) => void` | — | Called when the drawer settles at another snap point |
| `snapToSequentialPoints` | `boolean` | `false` | A fast swipe does not skip a snap point: the distance of the drag decides |
| `children` | `ReactNode` | — | The content: it scrolls |
| `primaryAction` | `ReactNode` | — | The main action of the footer, usually a Button with variant="primary" |
| `secondaryAction` | `ReactNode` | — | The second action of the footer |
| `closeLabel` | `string` | `'Close'` | The accessible name of the close button |
| `open` | `boolean` | — | Open state (controlled) |
| `defaultOpen` | `boolean` | `false` | Initially open (uncontrolled) |
| `onOpenChange` | `(open: boolean, details) => void` | — | Called when the drawer opens or closes |
| `modal` | `boolean \| 'trap-focus'` | `true` | `true` traps the focus, locks the scroll of the page and blocks it; `false` leaves the page usable; `trap-focus` traps the focus only |
| `disablePointerDismissal` | `boolean` | `false` | A press outside does not close the drawer |
| `keepMounted` | `boolean` | `false` | Keeps the drawer in the page when it is closed |
| `initialFocus` | `boolean \| RefObject<HTMLElement \| null> \| (() => HTMLElement \| boolean \| null \| undefined)` | — | What gets the focus when it opens |
| `finalFocus` | `boolean \| RefObject<HTMLElement \| null> \| (() => HTMLElement \| boolean \| null \| undefined)` | — | What gets the focus when it closes |
| `portalContainer` | `HTMLElement` | — | Where it is drawn (the end of the body by default) |
| `contentClassName` | `string` | — | Extra class on the content |
| `className` | `string` | — | Extra class on the panel (merged) |
| `aria-label` | `string` | — | The accessible name when there is no title |
| `ref` | `Ref<HTMLDivElement>` | — | Ref to the panel |

## Examples

- Not Modal
- Sides
- Snap Points
- Swipe To Open
- With Form

Live page: https://baseuikit.vercel.app/#/components/drawer
