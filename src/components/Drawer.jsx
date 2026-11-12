import { cx, useState, useEffect } from '../react.js';
import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { focusOnKeyboard } from './Dialog.jsx';
import { ControlSizeContext } from '../control-size.js';
import { describe } from '../doc.js';

// the side a drawer comes from and the direction in which it is swiped away
const SWIPE = { bottom: 'down', top: 'up', left: 'left', right: 'right' };

/**
 * A drawer: a panel that comes in from an edge of the screen, on the Base UI Drawer. It is swiped away with the finger or the pointer, and it can rest at several heights (`snapPoints`).
 * It has the header, the content and the footer of the Dialog. Use it for a secondary task that keeps the page behind it in view: filters, the details of an item, a cart.
 * A decision that needs an answer is the Dialog or the Alert Dialog.
 */
export function Drawer({
  side = 'bottom',
  snapPoints,
  snapPoint,
  defaultSnapPoint,
  onSnapPointChange,
  snapToSequentialPoints,
  title,
  subtitle,
  header = 'close',
  grabber,
  swipeToOpen = false,
  children,
  primaryAction,
  secondaryAction,
  closeLabel = 'Close',
  'aria-label': ariaLabel,
  className,
  contentClassName,
  portalContainer,
  keepMounted,
  initialFocus = focusOnKeyboard,
  finalFocus,
  ref,
  open,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  disablePointerDismissal,
  ...rest
}) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [scrolled, setScrolled] = useState(false);
  const isOpen = open ?? innerOpen;
  // A drawer that is mounted already open (a page that shows it with `{x && <Drawer open />}`) still slides in: it is closed for the first frame and opens on the next,
  // because the slide is a transition from the starting style and a transition does not run for what is open from the start.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const change = (next, details) => {
    if (open === undefined) setInnerOpen(next);
    if (!next) setScrolled(false);
    onOpenChange?.(next, details);
  };
  const hasTitle = title != null && title !== false;
  const hasSubtitle = hasTitle && subtitle != null && subtitle !== false;
  const hasHeader = Boolean(header);
  const hasClose = header === 'close';
  const hasActions = primaryAction !== undefined || secondaryAction !== undefined;
  const vertical = side === 'bottom' || side === 'top';
  const showGrabber = grabber ?? vertical;
  const grab = showGrabber && <div data-slot="drawer-grabber" className="bui-drawer__grabber" aria-hidden="true" />;
  return (
    <BaseDrawer.Root
      {...rest}
      open={isOpen && mounted}
      modal={modal}
      swipeDirection={SWIPE[side]}
      snapPoints={snapPoints}
      snapPoint={snapPoint}
      defaultSnapPoint={defaultSnapPoint}
      onSnapPointChange={onSnapPointChange}
      snapToSequentialPoints={snapToSequentialPoints}
      disablePointerDismissal={disablePointerDismissal}
      onOpenChange={change}
    >
      {swipeToOpen && <BaseDrawer.SwipeArea data-slot="drawer-swipe-area" data-side={side} className="bui-drawer__swipe-area" />}
      <BaseDrawer.VirtualKeyboardProvider>
      <BaseDrawer.Portal container={portalContainer} keepMounted={keepMounted}>
        <BaseDrawer.Backdrop data-slot="drawer-backdrop" className="bui-drawer__backdrop" />
        <BaseDrawer.Viewport data-slot="drawer-viewport" data-side={side} className="bui-drawer__viewport">
          <BaseDrawer.Popup
            ref={ref}
            data-slot="drawer"
            data-side={side}
            data-snap={snapPoints?.length ? '' : undefined}
            className={cx('bui-drawer__popup', className)}
            aria-label={ariaLabel}
            initialFocus={initialFocus}
            finalFocus={finalFocus}
            data-testid="drawer-root"
          >
            {side !== 'top' && grab}
            {hasHeader && (
              <header data-slot="drawer-header" className="bui-dialog__header" data-header={header} data-scrolled={scrolled || undefined}>
                <div data-slot="drawer-title-block" className="bui-dialog__title-block">
                  {hasTitle && (
                    <BaseDrawer.Title data-slot="drawer-title" className="bui-dialog__title">
                      {title}
                    </BaseDrawer.Title>
                  )}
                  {hasSubtitle && (
                    <BaseDrawer.Description data-slot="drawer-subtitle" className="bui-dialog__subtitle">
                      {subtitle}
                    </BaseDrawer.Description>
                  )}
                </div>
                {hasClose && (
                  <BaseDrawer.Close className="bui-dialog__icon-button bui-dialog__close-button" aria-label={closeLabel} data-testid="drawer-close-button">
                    <BuiltinIcon name="close" size={24} aria-hidden="true" />
                  </BaseDrawer.Close>
                )}
              </header>
            )}
            {!hasHeader && hasTitle && <BaseDrawer.Title className="bui-dialog__visually-hidden">{title}</BaseDrawer.Title>}
            {!hasClose && (
              <BaseDrawer.Close className="bui-dialog__visually-hidden" data-testid="drawer-close-button">
                {closeLabel}
              </BaseDrawer.Close>
            )}
            <BaseDrawer.Content
              data-slot="drawer-content"
              className={cx('bui-dialog__content bui-drawer__content', contentClassName)}
              data-without-header={!hasHeader || undefined}
              data-testid="drawer-content"
              onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
            >
              {children}
            </BaseDrawer.Content>
            {hasActions && (
              <footer data-slot="drawer-footer" className="bui-dialog__actions">
                {/* the buttons of a drawer are large (56px, text 16), as in a sheet, unless one says otherwise */}
                <ControlSizeContext.Provider value="lg">
                  {primaryAction !== undefined && <div data-slot="drawer-action" className="bui-dialog__action">{primaryAction}</div>}
                  {secondaryAction !== undefined && <div data-slot="drawer-action" className="bui-dialog__action">{secondaryAction}</div>}
                </ControlSizeContext.Provider>
              </footer>
            )}
            {side === 'top' && grab}
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
      </BaseDrawer.VirtualKeyboardProvider>
    </BaseDrawer.Root>
  );
}
describe(
  Drawer,
  'A panel that comes in from an edge of the screen, on the Base UI Drawer. It is swiped away with the finger or the pointer, and it can rest at several heights. It has the header, the content and the footer of the Dialog. Use it for a secondary task that keeps the page behind it in view (filters, the details of an item, a cart); a decision that needs an answer is the Dialog',
  {
    side: ["'bottom' | 'top' | 'left' | 'right'", "'bottom'", 'The edge the drawer comes from, and the direction in which it is swiped away', 'Look'],
    title: ['ReactNode', null, 'The title of the drawer (also its accessible name)', 'Look'],
    subtitle: ['ReactNode', null, 'A line under the title; shown only with the title', 'Look'],
    header: ["'close' | 'title-only' | false", "'close'", 'The header: with the close button, the title alone, or none (the title is then read by a screen reader only)', 'Look'],
    grabber: ['boolean', 'true at the top and the bottom', 'The small bar that says the drawer can be dragged', 'Look'],
    swipeToOpen: ['boolean', 'false', 'An invisible strip along its edge opens the drawer when the finger swipes from the edge in (a cart, a menu). The drawer then keeps being drawn while it is closed only as the strip, so give it an `open` that follows `onOpenChange`', 'Control'],
    snapPoints: ['Array<number | string>', null, 'The heights at which the drawer rests when it is dragged: a number from 0 to 1 is a part of the screen, a number over 1 is px, a string takes `px` or `rem` (`"30rem"`). The largest is the open height, for example `["20rem", 1]`', 'Control'],
    snapPoint: ['number | string | null', null, 'The active snap point (controlled)', 'Control'],
    defaultSnapPoint: ['number | string | null', null, 'The snap point it opens at (uncontrolled)', 'Control'],
    onSnapPointChange: ['(snapPoint: number | string | null, details) => void', null, 'Called when the drawer settles at another snap point', 'Control'],
    snapToSequentialPoints: ['boolean', 'false', 'A fast swipe does not skip a snap point: the distance of the drag decides', 'Control'],
    children: ['ReactNode', null, 'The content: it scrolls', 'Control'],
    primaryAction: ['ReactNode', null, 'The main action of the footer, usually a Button with variant="primary"', 'Control'],
    secondaryAction: ['ReactNode', null, 'The second action of the footer', 'Control'],
    closeLabel: ['string', "'Close'", 'The accessible name of the close button', 'Control'],
    open: ['boolean', null, 'Open state (controlled)', 'State'],
    defaultOpen: ['boolean', 'false', 'Initially open (uncontrolled)', 'State'],
    onOpenChange: ['(open: boolean, details) => void', null, 'Called when the drawer opens or closes', 'State'],
    modal: ["boolean | 'trap-focus'", 'true', '`true` traps the focus, locks the scroll of the page and blocks it; `false` leaves the page usable; `trap-focus` traps the focus only', 'State'],
    disablePointerDismissal: ['boolean', 'false', 'A press outside does not close the drawer', 'State'],
    keepMounted: ['boolean', 'false', 'Keeps the drawer in the page when it is closed', 'State'],
    initialFocus: ['boolean | RefObject<HTMLElement | null> | (() => HTMLElement | boolean | null | undefined)', null, 'What gets the focus when it opens', 'Other'],
    finalFocus: ['boolean | RefObject<HTMLElement | null> | (() => HTMLElement | boolean | null | undefined)', null, 'What gets the focus when it closes', 'Other'],
    portalContainer: ['HTMLElement', null, 'Where it is drawn (the end of the body by default)', 'Other'],
    contentClassName: ['string', null, 'Extra class on the content', 'Other'],
    className: ['string', null, 'Extra class on the panel (merged)', 'Other'],
    'aria-label': ['string', null, 'The accessible name when there is no title', 'Other'],
    ref: ['Ref<HTMLDivElement>', null, 'Ref to the panel', 'Other'],
  },
);

/**
 * Wraps the app, so the page can react to a drawer that is open: `DrawerIndent` inside it steps back (smaller, with rounded corners) while any drawer is open.
 */
export function DrawerProvider({ children }) {
  return <BaseDrawer.Provider>{children}</BaseDrawer.Provider>;
}
describe(DrawerProvider, 'Wraps the app so that the page can react to an open drawer: the Drawer Indent inside it steps back while any drawer is open. Put the drawers inside it', {
  children: ['ReactNode', null, 'The app, with the Drawer Indent and the drawers'],
});
/** The main UI of the app, inside a `DrawerProvider`: it steps back (scales down, rounded) while a drawer is open, on a background that is behind it. */
export function DrawerIndent({ className, children, ...rest }) {
  return (
    <>
      <BaseDrawer.IndentBackground data-slot="drawer-indent-background" className="bui-drawer__indent-background" />
      <BaseDrawer.Indent data-slot="drawer-indent" className={cx('bui-drawer__indent', className)} {...rest}>
        {children}
      </BaseDrawer.Indent>
    </>
  );
}
describe(DrawerIndent, 'The main UI of the app, inside a Drawer Provider: it steps back (smaller, with rounded corners) while a drawer is open, like the page behind a sheet on a phone', {
  children: ['ReactNode', null, 'The page'],
  className: ['string', null, 'Extra class (merged)'],
});
