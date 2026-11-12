import { cx } from '../../../src/react.js';

/**
 * The content of a page as white islands on the grey page: the controls (the bar, the same in every page, white on the grey page itself) above an island with the content; `split` leaves the islands to the content.
 * `flush` takes the room off the content island for a content that makes its own (the list of topics and the topic).
 */
export function Panel({ start, end, children, className, flush = false, split = false, ...rest }) {
  return (
    <div className={cx('vd-panel', className)} {...rest}>
      {(start || end) && (
        <div className="vd-panel__bar">
          <div className="vd-panel__group">{start}</div>
          <div className="vd-panel__group">{end}</div>
        </div>
      )}
      {split ? <div className="vd-panel__split">{children}</div> : <section className={cx('vd-island', 'vd-panel__body', flush && 'vd-panel__body--flush')}>{children}</section>}
    </div>
  );
}
