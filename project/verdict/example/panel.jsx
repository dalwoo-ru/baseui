import { cx } from '../../../src/react.js';

/** A white island on the grey page: an optional bar with controls (the same in every page), a line, and the content. */
export function Panel({ start, end, children, className, ...rest }) {
  return (
    <section className={cx('vd-island', 'vd-panel', className)} {...rest}>
      {(start || end) && (
        <div className="vd-panel__bar">
          <div className="vd-panel__group">{start}</div>
          <div className="vd-panel__group">{end}</div>
        </div>
      )}
      <div className="vd-panel__body">{children}</div>
    </section>
  );
}
