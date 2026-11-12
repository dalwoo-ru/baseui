import { cx } from '../../../src/react.js';

/**
 * A white island on the grey page: an optional bar with controls (the same in every page) and the content. The bar has the same room on every side, and the content stands
 * at the same inset as the controls, so a table's text and its dividers run from the left edge of the controls to the right one and never to the edge of the island.
 * `flush` takes the inset off for a content that makes its own (the list of topics and the topic).
 */
export function Panel({ start, end, children, className, flush = false, ...rest }) {
  return (
    <section className={cx('vd-island', 'vd-panel', className)} {...rest}>
      {(start || end) && (
        <div className="vd-panel__bar">
          <div className="vd-panel__group">{start}</div>
          <div className="vd-panel__group">{end}</div>
        </div>
      )}
      <div className={cx('vd-panel__body', flush && 'vd-panel__body--flush')}>{children}</div>
    </section>
  );
}
