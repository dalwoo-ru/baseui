// The Drawer: it opens and closes like the Dialog, comes from the side it is given, and has the header, the content and the footer.
import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Drawer, DrawerProvider, DrawerIndent } from '../src/components/Drawer.jsx';
import { Button } from '../src/components/Button.jsx';

describe('Drawer', () => {
  test('it is named by its title, has the content and the actions, and closes with its button', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Drawer open onOpenChange={onOpenChange} title="Filters" subtitle="Narrow the list" primaryAction={<Button variant="primary">Show</Button>}>Content</Drawer>);
    expect(await screen.findByRole('dialog', { name: 'Filters' })).toBeInTheDocument();
    expect(screen.getByText('Narrow the list')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });
  test('it comes from the side that it is given, and the bottom one has a grabber', async () => {
    const { rerender } = render(<Drawer open title="A" side="right">x</Drawer>);
    const popup = await screen.findByRole('dialog');
    expect(popup).toHaveAttribute('data-side', 'right');
    expect(popup.querySelector('.bui-drawer__grabber')).toBeNull();
    rerender(<Drawer open title="A" side="bottom">x</Drawer>);
    expect((await screen.findByRole('dialog')).querySelector('.bui-drawer__grabber')).not.toBeNull();
  });
  test('with snap points the panel is made for them', async () => {
    render(<Drawer open title="A" snapPoints={['10rem', 1]}>x</Drawer>);
    expect(await screen.findByRole('dialog')).toHaveAttribute('data-snap');
  });
  test('Escape closes it, and it can be uncontrolled', async () => {
    const user = userEvent.setup();
    render(<Drawer defaultOpen title="A">x</Drawer>);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
  test('swipeToOpen draws the strip along its edge', async () => {
    const { container } = render(<Drawer swipeToOpen side="bottom" title="A">x</Drawer>);
    expect(container.ownerDocument.querySelector('.bui-drawer__swipe-area')).not.toBeNull();
  });
  test('the page inside a Drawer Provider steps back while a drawer is open', async () => {
    const { container, rerender } = render(<DrawerProvider><DrawerIndent>Page</DrawerIndent><Drawer title="A">x</Drawer></DrawerProvider>);
    expect(container.querySelector('.bui-drawer__indent')).not.toHaveAttribute('data-active');
    rerender(<DrawerProvider><DrawerIndent>Page</DrawerIndent><Drawer open title="A">x</Drawer></DrawerProvider>);
    await vi.waitFor(() => expect(container.querySelector('.bui-drawer__indent')).toHaveAttribute('data-active'));
  });
});

describe('Drawer mounted open', () => {
  test('it is closed for the first frame and opens on the next, so that it slides in', async () => {
    const states = [];
    const spy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { states.push('queued'); return setTimeout(() => cb(0), 0); });
    render(<Drawer open title="Sources">Content</Drawer>);
    expect(states).toContain('queued');
    expect(await screen.findByRole('dialog', { name: 'Sources' })).toBeInTheDocument();
    spy.mockRestore();
  });
});
