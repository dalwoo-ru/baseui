import { cx, useState, useMemo, useId } from '../react.js';
import { Autocomplete } from '@base-ui/react/autocomplete';
import { FieldShell, inlineLabel, FIELD_SIZE_DOC, FIELD_TEXT_DOC, FIELD_LABEL_DOC, FIELD_PLACEHOLDER_DOC, FIELD_VALIDATE_DOC, FIELD_VALIDATION_MODE_DOC, FIELD_VALIDATION_DEBOUNCE_DOC } from './FieldShell.jsx';
import { DropdownList, isOption, optionLabel } from './dropdown-parts.jsx';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { describe } from '../doc.js';

const PARTS = {
  Portal: Autocomplete.Portal,
  Positioner: Autocomplete.Positioner,
  Popup: Autocomplete.Popup,
  List: Autocomplete.List,
  Item: Autocomplete.Item,
  Indicator: () => null,   // a suggestion is not selected: it fills the text
  Empty: Autocomplete.Empty,
};
const text = (node) => (typeof node === 'string' || typeof node === 'number' ? String(node) : undefined);

/**
 * A field of free text that suggests as you type: the Base UI Autocomplete in the shared field shell. The value is the text, whatever the person types; the suggestions only help to
 * write it (a search, a city, a tag). The value is always one of the options in the Combobox Input, which does not take free text. The suggestions stay under the field on a phone too.
 */
export function AutocompleteInput({
  options = [],
  label,
  placeholder: placeholderProp,
  labelPlacement: labelPlacementProp,
  caption,
  status,
  validate,
  validationMode,
  validationDebounceTime,
  value,
  defaultValue = '',
  onValueChange,
  mode = 'list',
  filter,
  limit,
  autoHighlight = false,
  openOnInputClick = false,
  emptyText = 'No suggestions',
  searching = false,
  searchingText = 'Searching',
  onOpenChange,
  onBlur,
  className,
  ref,
  id,
  name,
  required,
  readOnly = false,
  disabled = false,
  loading = false,
  variant,
  size,
  textSize,
  startIcon,
  prefix,
  suffix,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...rest
}) {
  // an inline label is drawn as the placeholder and is the name of the field
  const { labelPlacement, placeholder } = inlineLabel(label, labelPlacementProp, placeholderProp);
  const autoId = useId();
  const inputId = id ?? autoId;
  const labelId = useId();
  const idBase = useId();
  const captionId = useId();
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  const change = (next, details) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next, details);
  };
  // an option is a text, or an object whose `value` is the text that fills the field and whose `label` is what the list draws
  const real = useMemo(() => options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)).filter(isOption), [options]);
  const values = useMemo(() => real.map((o) => o.value), [real]);
  const byValue = useMemo(() => new Map(real.map((o) => [o.value, o])), [real]);
  const labelOf = (v) => optionLabel(byValue.get(v), v);
  const describedBy = [ariaDescribedBy, caption ? captionId : undefined].filter(Boolean).join(' ') || undefined;
  const plainLabel = text(label);
  const plainPlaceholder = text(placeholder);
  const shown = !!label && labelPlacement !== 'none';
  const labelledBy = ariaLabelledBy ?? (!ariaLabel && shown ? labelId : undefined);
  const accessibleName = ariaLabel ?? (labelledBy ? undefined : plainLabel?.trim() || plainPlaceholder?.trim() || undefined);
  const stateText = searching ? searchingText : emptyText;
  return (
    <FieldShell
      control="autocomplete"
      variant={variant}
      size={size}
      textSize={textSize}
      label={shown ? label : undefined}
      labelId={labelId}
      labelPlacement={labelPlacement === 'none' ? 'none' : labelPlacement}
      caption={caption}
      captionId={captionId}
      status={status}
      validate={validate}
      validationMode={validationMode}
      validationDebounceTime={validationDebounceTime}
      name={name}
      value={current}
      disabled={disabled}
      loading={loading}
      startIcon={startIcon}
      valueKey={String(current ?? '')}
      onBlur={onBlur}
      className={cx(suffix && 'bui-typeahead__has-suffix', className)}
    >
      <Autocomplete.Root
        {...rest}
        id={inputId}
        name={name}
        required={required}
        readOnly={readOnly}
        disabled={disabled || loading}
        mode={/** @type {any} */ (mode)}
        items={values}
        itemToStringValue={(v) => v}
        {...(filter !== undefined ? { filter } : {})}
        {...(limit !== undefined ? { limit } : {})}
        autoHighlight={autoHighlight}
        openOnInputClick={openOnInputClick}
        value={current}
        onValueChange={change}
        onOpenChange={onOpenChange}
      >
        <Autocomplete.InputGroup className="bui-typeahead__control">
          <div style={{ display: 'contents' }}>
            {prefix && <span className="bui-typeahead__affix">{prefix}</span>}
            <Autocomplete.Input
              id={inputId}
              ref={ref}
              className="bui-typeahead__input"
              placeholder={plainPlaceholder}
              {...(accessibleName ? { 'aria-label': accessibleName } : {})}
              {...(labelledBy ? { 'aria-labelledby': labelledBy } : {})}
              aria-describedby={describedBy}
              aria-invalid={status === 'error' || undefined}
              data-testid="autocomplete-input"
            />
            {suffix && <span className="bui-typeahead__affix">{suffix}</span>}
            <Autocomplete.Clear className="bui-typeahead__clear" aria-label="Clear field">
              <BuiltinIcon name="close" size={24} aria-hidden="true" />
            </Autocomplete.Clear>
          </div>
        </Autocomplete.InputGroup>
        <DropdownList parts={PARTS} mode="combobox" suggestions size={size} anchor={undefined} options={real} idBase={idBase} testIdPrefix="autocomplete-option" emptyText={stateText} />
      </Autocomplete.Root>
    </FieldShell>
  );
}
describe(
  AutocompleteInput,
  'A field of free text that suggests as you type: the Base UI Autocomplete in the shared field shell. The value is the text that the person writes (a search, a city, a tag), and the suggestions only help to write it. A choice from a list is the Combobox Input, which takes only its options. The suggestions stay under the field on a phone too. Part of the text field family: `size`, `textSize` and the label are those of the Text Input',
  {
    options: ["Array<string | { value: string; label?: ReactNode; details?: ReactNode; icon?: ReactNode; avatar?: ReactNode; disabled?: boolean }>", '[]', 'The suggestions: a text, or an object whose `value` is the text that fills the field and whose `label` is what the list draws. Without `filter` the list shows the ones that contain what is typed', 'Control'],
    mode: ["'list' | 'both' | 'inline' | 'none'", "'list'", '`list` suggests in a list and the field keeps the text; `both` also fills the field with the highlighted suggestion (the rest selected); `inline` fills the field with it and does not open a list; `none` does neither: the list only follows the text', 'Control'],
    filter: ['((item: string, query: string) => boolean) | null', null, 'Decides which suggestions show for the text. The default shows the ones that contain it; `null` shows `options` as they are (a search that the server does: set `options` from the answer and `searching` while it runs)', 'Control'],
    limit: ['number', null, 'The most suggestions to show (all by default)', 'Control'],
    autoHighlight: ["boolean | 'always'", 'false', 'Highlights the first suggestion while the person types, so Enter takes it', 'Control'],
    openOnInputClick: ['boolean', 'false', 'Opens the list when the field is clicked (it opens when the person types by default)', 'Control'],
    emptyText: ['string', "'No suggestions'", 'What the list says when nothing matches', 'Control'],
    searching: ['boolean', 'false', 'The list says `searchingText` instead of `emptyText` while a search runs', 'Control'],
    searchingText: ['string', "'Searching'", 'What the list says while `searching`', 'Control'],
    placeholder: [...FIELD_PLACEHOLDER_DOC, 'Control'],
    prefix: ['ReactNode', null, 'Prefix before the text', 'Control'],
    suffix: ['ReactNode', null, 'Suffix after the text', 'Control'],
    startIcon: ['ReactNode', null, 'Icon at the start of the field (24px)', 'Control'],
    variant: ["'standard' | 'ghost'", "'standard'", 'Visual variant: `standard` has a background (the main one), `ghost` has none', 'Look'],
    size: [...FIELD_SIZE_DOC, 'Look'],
    textSize: [...FIELD_TEXT_DOC, 'Look'],
    label: ['ReactNode', null, 'The name of the field; see `labelPlacement`', 'Label'],
    labelPlacement: [...FIELD_LABEL_DOC, 'Label'],
    status: ["'error' | 'warning' | 'success'", null, 'Validation status of the field', 'State'],
    caption: ["ReactNode | { normal?: ReactNode; error?: ReactNode; warning?: ReactNode; success?: ReactNode }", null, 'The text under the field: one text, or an object by status', 'State'],
    disabled: ['boolean', 'false', 'Disabled state', 'State'],
    loading: ['boolean', 'false', 'Loading state: a skeleton instead of the content, the field is blocked', 'State'],
    readOnly: ['boolean', 'false', 'The text can be read and copied but not changed', 'State'],
    validate: [...FIELD_VALIDATE_DOC, 'State'],
    validationMode: [...FIELD_VALIDATION_MODE_DOC, 'State'],
    validationDebounceTime: [...FIELD_VALIDATION_DEBOUNCE_DOC, 'State'],
    value: ['string', null, 'The text (controlled)', 'Value'],
    defaultValue: ['string', "''", 'The initial text (uncontrolled)', 'Value'],
    onValueChange: ['(value: string, details: { reason: string; event: Event }) => void', null, 'Called with the text on every change (typed, or filled by a suggestion)', 'Value'],
    onOpenChange: ['(open: boolean, details) => void', null, 'Called when the list opens or closes', 'Value'],
    name: ['string', null, 'The name of the field in the data of a form', 'Value'],
    required: ['boolean', 'false', 'The text is needed before the form is sent', 'Value'],
    id: ['string', null, 'The id of the input (for a label of your own)', 'Other'],
    onBlur: ['(event) => void', null, 'Called when the focus leaves the field', 'Other'],
    className: ['string', null, 'Extra class on the outer wrapper (merged)', 'Other'],
    ref: ['Ref<HTMLInputElement>', null, 'Ref to the input element itself', 'Other'],
  },
);
