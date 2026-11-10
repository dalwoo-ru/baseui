import { cx, useState, useEffect, useMemo, useRef, useId } from '../react.js';
import { Dialog } from './Dialog.jsx';
import { SearchInput } from './SearchInput.jsx';
import { Button } from './Button.jsx';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { optionLabel } from './dropdown-parts.jsx';
import { describe } from '../doc.js';

/** Up to this width a list of options (Select Input, Combobox Input, Dropdown) opens as a bottom sheet, not as a menu over the page (rule M4). */
export const SHEET_QUERY = '(max-width: 767px)';

const matches = (option, query) => optionLabel(option, option.value).toLocaleLowerCase().includes(query);

/**
 * The mobile list of a Select Input or an Combobox Input: a bottom sheet with the options (and a search for an Combobox Input), which picks the value
 * at once (`commitOnSelect`) or on Apply. It is a Dialog; the options are plain buttons, so the page keeps its own scroll and keyboard. An option may have an `icon` or an `avatar` (a picture) before its label, as in the Dropdown.
 */
export function ChoiceSheet({
  open,
  title,
  options,
  value,
  multiple,
  searchable = false,
  emptyText = 'Nothing found',
  searchPlaceholder = 'Type',
  searchLabel = 'Search',
  action,
  commitOnSelect = false,
  dialogProps,
  dialogRef,
  onCommit,
  onOpenChange,
}) {
  const [picked, setPicked] = useState(value);
  const [query, setQuery] = useState('');
  const idBase = useId();
  const search = useRef(null);
  useEffect(() => {
    if (open) {
      setPicked(value);
      setQuery('');
    }
  }, [open, value]);
  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return q ? options.filter((o) => matches(o, q)) : options;
  }, [options, query]);
  const isOn = (v) => (Array.isArray(picked) ? picked.includes(v) : picked === v);
  const choose = (v) => {
    const next = multiple ? (isOn(v) ? picked.filter((x) => x !== v) : [...picked, v]) : v;
    setPicked(next);
    // a single choice is made and the sheet closes by itself; a multiple one waits for Apply
    if (commitOnSelect) {
      onCommit(next);
      onOpenChange?.(false, { reason: 'item-press' });
    }
  };
  const button = (
    <Button
      width="100%"
      data-testid="choice-field-mobile-action"
      data-dialog-close
      variant={action === 'close' ? 'secondary' : 'primary'}
      size="lg"
      onClick={action === 'apply' ? () => onCommit(picked) : undefined}
    >
      {action === 'close' ? 'Close' : 'Apply'}
    </Button>
  );
  const heading = dialogProps?.title === undefined ? title : dialogProps.title;
  return (
    <Dialog
      {...dialogProps}
      ref={dialogRef}
      open={open}
      title={heading}
      header={dialogProps?.header ?? (heading ? 'close' : false)}
      closeLabel={dialogProps?.closeLabel ?? (searchable ? 'Close' : 'Close the sheet')}
      contentClassName={dialogProps?.contentClassName}
      initialFocus={dialogProps?.initialFocus ?? (searchable ? search : false)}
      finalFocus={dialogProps?.finalFocus ?? false}
      primaryAction={action === 'apply' ? button : undefined}
      secondaryAction={action === 'close' ? button : undefined}
      onOpenChange={onOpenChange}
    >
      <div className="bui-choice-sheet__body" data-testid="choice-field-mobile-dialog-body">
        {searchable && (
          <SearchInput
            ref={search}
            className="bui-choice-sheet__search"
            size="sm"
            value={query}
            placeholder={searchPlaceholder}
            label={searchLabel}
            data-testid="choice-field-mobile-search-input"
            autoComplete="off"
            onChange={(e) => setQuery(e.currentTarget.value)}
          />
        )}
        {shown.length > 0 ? (
          <div
            className={cx('bui-choice-popup__list', 'bui-choice-sheet__list')}
            role="listbox"
            data-testid="choice-field-mobile-list"
            aria-multiselectable={multiple || undefined}
          >
            {shown.map((o, i) => {
              const on = isOn(o.value),
                labelId = `${idBase}-${i}-label`,
                detailsId = `${idBase}-${i}-details`;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="option"
                  className={cx('bui-choice-popup__item', 'bui-choice-sheet__option')}
                  aria-selected={on}
                  aria-labelledby={labelId}
                  aria-describedby={o.details ? detailsId : undefined}
                  disabled={o.disabled}
                  data-testid={`choice-field-mobile-option-${o.value}`}
                  data-disabled={o.disabled || undefined}
                  data-selected={on || undefined}
                  onClick={() => choose(o.value)}
                >
                  {o.avatar ? (
                    <img data-slot="choice-avatar" className="bui-dropdown__avatar" src={o.avatar} alt="" aria-hidden="true" />
                  ) : (
                    o.icon && (
                      <span data-slot="choice-icon" className="bui-dropdown__icon" aria-hidden="true">
                        {o.icon}
                      </span>
                    )
                  )}
                  <span id={labelId} className="bui-choice-popup__item-text">
                    {o.label}
                  </span>
                  {o.details && (
                    <span id={detailsId} className="bui-choice-popup__details">
                      {o.details}
                    </span>
                  )}
                  <span className="bui-choice-popup__indicator" aria-hidden="true">
                    {on && <BuiltinIcon name="check" size={24} />}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="bui-choice-popup__empty" role="status">
            {emptyText}
          </div>
        )}
      </div>
    </Dialog>
  );
}
describe(ChoiceSheet, 'The bottom sheet with a list of options that a Select Input, a Combobox Input and a Dropdown open on a phone. It is their part: use those components, which open it by themselves; it is exported for a choice that has no field', {
  open: ['boolean', null, 'Open state (controlled)'],
  title: ['ReactNode', null, 'The title of the sheet'],
  options: ['Array<{ value: string; label: ReactNode; details?: ReactNode; icon?: ReactNode; avatar?: ReactNode; subitem?: boolean; disabled?: boolean }>', null, 'The options'],
  value: ['string | string[] | null', null, 'The selected value, or the values with `multiple`'],
  multiple: ['boolean', 'false', 'Several options can be chosen'],
  searchable: ['boolean', 'false', 'A search field above the list'],
  emptyText: ['string', "'Nothing found'", 'What the list says when the search finds nothing'],
  searchPlaceholder: ['string', "'Type'", 'The placeholder of the search field'],
  searchLabel: ['string', "'Search'", 'The accessible name of the search field'],
  action: ["'apply' | 'close'", null, 'The button of the footer: `apply` takes the choice, `close` closes the sheet'],
  commitOnSelect: ['boolean', 'false', 'A press on an option takes it and closes the sheet (a single choice)'],
  dialogProps: ['Record<string, unknown>', null, 'Props for the Dialog of the sheet'],
  dialogRef: ['Ref<HTMLDivElement>', null, 'Ref to the Dialog of the sheet'],
  onCommit: ['(value: string | string[] | null) => void', null, 'Called with the choice when it is taken'],
  onOpenChange: ['(open: boolean, details: { reason: string; event?: Event }) => void', null, 'Called when the sheet opens or closes'],
});
