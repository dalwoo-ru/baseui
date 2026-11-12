import { cx } from '../../../src/react.js';

/**
 * The content of a page as white islands on the grey page: an island with the controls (the bar, the same in every page) above an island with the content.
 * `flush` takes the room off the content island for a content that makes its own (the list of topics and the topic).
 */
export function Panel({ start, end, children, className, flush = false, ...rest }) {
  return (
    <div className={cx('vd-panel', className)} {...rest}>
      {(start || end) && (
        <div className="vd-island vd-panel__bar">
          <div className="vd-panel__group">{start}</div>
          <div className="vd-panel__group">{end}</div>
        </div>
      )}
      <section className={cx('vd-island', 'vd-panel__body', flush && 'vd-panel__body--flush')}>{children}</section>
    </div>
  );
}
