import { cx, Fragment } from '../react.js';
import { Icon } from '../icons.jsx';
import { describe } from '../doc.js';

export function Breadcrumbs({ items, label = 'Breadcrumbs', className, ...rest }) {
  return (
    <nav aria-label={label} data-slot="breadcrumbs" className={cx('bui-breadcrumbs', className)} {...rest}>
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          const content =
            last || (!item.href && !item.onClick) ? (
              <span data-slot="breadcrumbs-current" className="bui-breadcrumbs__current" aria-current={last ? 'page' : undefined}>
                {item.label}
              </span>
            ) : item.href ? (
              <a data-slot="breadcrumbs-link" className="bui-breadcrumbs__link" href={item.href} onClick={item.onClick}>
                {item.label}
              </a>
            ) : (
              <button type="button" data-slot="breadcrumbs-link" className="bui-breadcrumbs__link" onClick={item.onClick}>
                {item.label}
              </button>
            );
          return (
            <Fragment key={i}>
              <li>{content}</li>
              {!last && (
                <li aria-hidden="true" data-slot="breadcrumbs-sep" className="bui-breadcrumbs__sep">
                  <Icon name="chevronRight" size={16} />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

describe(Breadcrumbs, 'Links that show where the user is in a hierarchy.', {
  items: ['Array<{ label: ReactNode; href?: string; onClick?: () => void }>', null, 'Breadcrumb items in order'],
  label: ['string', "'Breadcrumbs'", 'Accessible name'],
});
