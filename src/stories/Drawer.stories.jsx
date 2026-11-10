import { useState } from '../react.js';
import { Drawer } from '../components/Drawer.jsx';
import { Button } from '../components/Button.jsx';
import { TextInput } from '../components/TextInput.jsx';
import { meta } from './_helpers.jsx';

const TEXT = 'The morning began without any particular promise, which was perhaps why it felt unusually open. A pale light rested on the rooftops, and the street below was still deciding what kind of day it wanted to be.';
const PARAGRAPHS = ['one', 'two', 'three', 'four', 'five', 'six'];

// a drawer is opened by a button (several of them on one page would cover each other)
function Demo({ initialOpen = false, ...props }) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <>
      {!open && <Button onClick={() => setOpen(true)}>Open Drawer</Button>}
      <Drawer {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}
export default meta({
  title: 'Components/Drawer',
  component: Drawer,
  description: 'A panel that comes in from an edge of the screen, on the Base UI Drawer: swiped away with the finger or the pointer, resting at several heights with `snapPoints`',
  args: {
    side: 'bottom',
    title: 'Filters',
    subtitle: 'The list behind stays in view',
    header: 'close',
    children: PARAGRAPHS.map((p) => <p key={p}>{TEXT}</p>),
    primaryAction: <Button variant="primary">Show 24 results</Button>,
    secondaryAction: <Button variant="secondary">Reset</Button>,
  },
  argTypes: {
    side: { control: 'inline-radio' },
    title: { control: 'text' },
    subtitle: { control: 'text' },
    header: { control: 'inline-radio', options: ['close', 'title-only', false] },
    children: { control: false },
    primaryAction: { control: false },
    secondaryAction: { control: false },
  },
});
const render = (args) => <Demo {...args} />;
const story = (name, args, source, description) => ({ name, args, render, parameters: { docs: { description: { story: description }, source: { originalSource: source } } } });
export const Playground = { render, parameters: { docs: { source: { originalSource: '{}' } } } };
export const Sides = story('Sides', { side: 'right', title: 'Cart', subtitle: undefined, secondaryAction: undefined, primaryAction: <Button variant="primary">Checkout</Button> }, `<Drawer side="right" title="Cart" primaryAction={<Button variant="primary">Checkout</Button>}>…</Drawer>`, 'The drawer comes from `bottom` (the default), `top`, `left` or `right`, and is swiped away the same way. The bottom one has a grabber, the side ones do not');
export const SnapPoints = story('Snap Points', { snapPoints: ['16rem', 1], title: 'Snap points', subtitle: 'Drag it between the two heights' }, `<Drawer snapPoints={['16rem', 1]} title="Snap points">…</Drawer>`, 'With `snapPoints` the drawer rests at the heights that you give when it is dragged: a number from 0 to 1 is a part of the screen, a string is `px` or `rem`. The last one is the open height');
export const WithForm = story('With Form', { title: 'New address', subtitle: undefined, children: <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)' }}><TextInput label="Street" /><TextInput label="City" /></div> }, `<Drawer title="New address" primaryAction={<Button variant="primary" type="submit">Save address</Button>}>…</Drawer>`);
export const NotModal = story('Not Modal', { modal: false, disablePointerDismissal: true, title: 'Not modal', subtitle: 'The page behind can be used' }, `<Drawer modal={false} disablePointerDismissal title="Not modal">…</Drawer>`, '`modal={false}` leaves the page behind usable (no focus trap, no scroll lock); `disablePointerDismissal` keeps it open when the page is pressed');
export const SwipeToOpen = story('Swipe To Open', { swipeToOpen: true, title: 'Swipe from the edge', subtitle: 'Swipe up from the bottom edge of the screen to open it again' }, `<Drawer swipeToOpen title="Swipe from the edge">…</Drawer>`, 'With `swipeToOpen` a strip along the edge listens to the finger: a swipe from the edge inwards opens the drawer (it is made for a touch screen)');
export const __namedExportsOrder = ['Playground', 'Sides', 'SnapPoints', 'WithForm', 'NotModal', 'SwipeToOpen'];
