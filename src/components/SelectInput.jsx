import { changeDetails, cx, isValidElement, useState, useRef, useEffect, useMemo, useId } from '../react.js';
import { Select as BaseSelect } from '@base-ui/react/select';
import { FieldShell, inlineLabel, FIELD_SIZE_DOC, FIELD_TEXT_DOC, FIELD_LABEL_DOC, FIELD_PLACEHOLDER_DOC, FIELD_VALIDATE_DOC, FIELD_VALIDATION_MODE_DOC, FIELD_VALIDATION_DEBOUNCE_DOC } from './FieldShell.jsx';
import { ChoiceSheet, SHEET_QUERY } from './ChoiceSheet.jsx';
import { DropdownList, isOption } from './dropdown-parts.jsx';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { useMediaQuery } from '../theme-flags.js';
import { describe } from '../doc.js';

export { SHEET_QUERY };

/** Focus leaving the field for its own list (the popup or the sheet) is not a blur: the host gets `onBlur` only when the focus really goes elsewhere. */
export function useChoiceBlur(onBlur) {
  const positionerRef = useRef(null);
  const dialogRef = useRef(null);
  return {
    positionerRef,
    dialogRef,
    handleBlur: (e) => {
      const next = e.relatedTarget;
      if (
        (next instanceof Node && e.currentTarget.contains(next)) ||
        (next instanceof Node && positionerRef.current?.contains(next)) ||
        (next instanceof Node && dialogRef.current?.contains(next))
      )
        return;
      onBlur?.(e);
    },
  };
}

/** The press events of the field on a phone: they open the sheet (the Base UI popup stays closed), a touch waits for the end of the gesture. */
export function useSheetTrigger(setOpen, reason) {
  const pointerType = useRef(null);
  const open = (event, trigger) => {
    let canceled = false,
      propagation = false;
    setOpen(true, {
      reason,
      event,
      trigger,
      cancel: () => {
        canceled = true;
      },
      allowPropagation: () => {
        propagation = true;
      },
      get isCanceled() {
        return canceled;
      },
      get isPropagationAllowed() {
        return propagation;
      },
    });
  };
  return {
    onPointerDown: (e) => {
      if (e.button !== 0 || e.ctrlKey) return;
      pointerType.current = e.pointerType;
      e.preventDefault();
    },
    onPointerUp: (e) => {
      if (e.button !== 0 || e.ctrlKey || e.pointerType !== 'touch') return;
      const native = e.nativeEvent,
        el = e.currentTarget;
      window.setTimeout(() => open(native, el), 0);
    },
    onClick: (e) => {
      const type = pointerType.current;
      pointerType.current = null;
      if (type !== 'touch' || e.detail === 0) open(e.nativeEvent, e.currentTarget);
    },
  };
}

/** The "Select all" row of a multiple field: its label and what it does. */
export function selectAllRow(selectAll, options, value, change) {
  if (!selectAll) return null;
  const values = options.filter((o) => isOption(o) && !o.disabled).map((o) => o.value);
  const all = values.length > 0 && values.every((v) => (value || []).includes(v));
  return { label: typeof selectAll === 'string' ? selectAll : all ? 'Remove all' : 'Select all', onClick: () => change(all ? [] : values) };
}

const PARTS = {
  Portal: BaseSelect.Portal,
  Positioner: BaseSelect.Positioner,
  Popup: BaseSelect.Popup,
  List: BaseSelect.List,
  Item: BaseSelect.Item,
  ItemText: BaseSelect.ItemText,
  Indicator: BaseSelect.ItemIndicator,
};

/**
 * A selector: a field, or any element, that opens a list of options. The Base UI Select inside the shared field shell (the shell sits outside
 * Select.Root so that the filled state reaches the Field). Single and multiple selection. Below 768px the list is a bottom sheet.
 * For searching the options use the ComboboxInput.
 */
export function SelectInput({
  trigger,
  options,
  label,
  placeholder: placeholderProp,
  labelPlacement: labelPlacementProp,
  caption,
  status,
  validate,
  validationMode,
  validationDebounceTime,
  value,
  defaultValue,
  multiple = false,
  selectAll = false,
  onValueChange,
  onBlur,
  className,
  ref,
  disabled = false,
  loading = false,
  variant,
  size,
  textSize,
  startIcon,
  prefix,
  suffix,
  modal = true,
  mobileDialogProps,
  open,
  defaultOpen = false,
  onOpenChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...rest
}) {
  // an inline label is drawn as the placeholder and is the name of the field
  const { labelPlacement, placeholder } = inlineLabel(label, labelPlacementProp, placeholderProp);
  const sheet = useMediaQuery(SHEET_QUERY);
  const custom = trigger != null;
  const customTrigger = custom ? (
    isValidElement(trigger) ? (
      trigger
    ) : (
      <button type="button" className="bui-selector-trigger">
        {trigger}
      </button>
    )
  ) : null;
  const idBase = useId();
  const captionId = useId();
  const { positionerRef, dialogRef, handleBlur } = useChoiceBlur(onBlur);
  const cell = useRef(null);
  const [inner, setInner] = useState(() => defaultValue ?? (multiple ? [] : null));
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const current = value === undefined ? inner : value;
  const isOpen = open ?? innerOpen;
  const wasOpen = useRef(isOpen);
  // the sheet closing is a blur of the field: the host (a form) validates on it
  useEffect(() => {
    if (sheet && wasOpen.current && !isOpen) cell.current?.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    wasOpen.current = isOpen;
  }, [sheet, isOpen]);
  const change = (next, details) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next, details && typeof details === 'object' && 'reason' in details ? details : changeDetails());
  };
  const setOpen = (next, details) => {
    onOpenChange?.(next, details);
    if (!details.isCanceled && open === undefined) setInnerOpen(next);
  };
  const rootOpenChange = (next, details) => {
    if (sheet) {
      if (next) setOpen(true, details);
      return;
    }
    setOpen(next, details);
  };
  const press = useSheetTrigger(setOpen, 'trigger-press');
  const items = useMemo(() => options.filter(isOption).map(({ value: v, label: l }) => ({ value: v, label: l })), [options]);
  const invalid = status === 'error';
  const describedBy = [ariaDescribedBy, caption ? captionId : undefined].filter(Boolean).join(' ') || undefined;
  const triggerProps = {
    ref,
    ...(sheet ? { 'aria-expanded': isOpen, ...press } : {}),
    ...(ariaLabel || (labelPlacement === 'none' && typeof label === 'string') ? { 'aria-label': ariaLabel ?? label } : {}),
    ...(ariaLabelledBy ? { 'aria-labelledby': ariaLabelledBy } : {}),
  };
  const body = (
    <BaseSelect.Root
      {...rest}
      disabled={disabled || loading}
      modal={!sheet && modal}
      items={items}
      multiple={multiple}
      value={current}
      open={!sheet && isOpen}
      onOpenChange={rootOpenChange}
      onValueChange={(v, d) => change(v, d)}
    >
      {custom ? (
        <BaseSelect.Trigger {...triggerProps} render={customTrigger} />
      ) : (
        <BaseSelect.Trigger
          {...triggerProps}
          className="bui-selector__trigger"
          data-testid="selector-trigger"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        >
          {prefix && <span className="bui-selector__affix">{prefix}</span>}
          <BaseSelect.Value className="bui-selector__value" placeholder={placeholder} />
          {suffix && <span className="bui-selector__affix">{suffix}</span>}
          <BaseSelect.Icon className="bui-selector__chevron">
            <BuiltinIcon name="chevronDown" size={24} aria-hidden="true" />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
      )}
      {!sheet && (
        <DropdownList
          parts={PARTS}
          mode="select"
          size={size}
          selectAll={selectAllRow(selectAll, options, current, change)}
          positionerRef={positionerRef}
          anchor={cell}
          menu={custom}
          options={options}
          idBase={idBase}
          testIdPrefix="select-option"
        />
      )}
      {sheet && (
        <ChoiceSheet
          open={isOpen}
          title={label}
          options={options.filter(isOption)}
          value={current}
          multiple={multiple}
          action={multiple ? 'apply' : 'close'}
          commitOnSelect={!multiple}
          dialogProps={mobileDialogProps}
          dialogRef={dialogRef}
          onCommit={change}
          onOpenChange={(o, d) => setOpen(o, d)}
        />
      )}
    </BaseSelect.Root>
  );
  if (custom) return body;
  return (
    <FieldShell
      control="select"
      variant={variant}
      size={size}
      textSize={textSize}
      label={label}
      labelPlacement={labelPlacement}
      caption={caption}
      captionId={captionId}
      status={status}
      validate={validate}
      validationMode={validationMode}
      validationDebounceTime={validationDebounceTime}
      name={rest.name}
      value={current}
      disabled={disabled}
      loading={loading}
      startIcon={startIcon}
      multiple={multiple}
      onBlur={handleBlur}
      cellRef={cell}
      valueKey={JSON.stringify(current ?? null)}
      className={cx(suffix && 'bui-selector__has-suffix', className)}
    >
      {body}
    </FieldShell>
  );
}
describe(
  SelectInput,
  'A field, or any element, that opens a list of options: the Base UI Select in the shared field shell. Single and multiple selection; below 768px the list is a bottom sheet. Part of the text field family (Text Input, Number Input, Select Input, Combobox Input): they share the field shell, so `size`, `text` and the label (always one step smaller than the text) are the same in all of them',
  {
    options: [
      "Array<{ value: string; label: ReactNode; details?: ReactNode; icon?: ReactNode; avatar?: ReactNode; subitem?: boolean; disabled?: boolean } | { type: 'group'; label: ReactNode } | { type: 'divider' }>",
      null,
      'Options, group titles and dividers',
    ],
    value: ['string | string[] | null', null, 'Selected value, or the values when `multiple` (controlled)'],
    defaultValue: ['string | string[] | null', null, 'Initial selection (uncontrolled)'],
    onValueChange: ['(value, details: { reason: string; event?: Event }) => void', null, 'Called when the selection changes'],
    onBlur: ['(event) => void', null, 'Called when the focus leaves the field'],
    validate: FIELD_VALIDATE_DOC,
    validationMode: FIELD_VALIDATION_MODE_DOC,
    validationDebounceTime: FIELD_VALIDATION_DEBOUNCE_DOC,
    trigger: [
      'ReactNode',
      null,
      'Any element that opens the list: a button, an icon button or text. Without it the field itself is the trigger. A string becomes a plain button; an element gets the trigger props and a ref',
    ],
    label: ['ReactNode', null, 'Field label'],
    placeholder: FIELD_PLACEHOLDER_DOC,
    labelPlacement: FIELD_LABEL_DOC,
    variant: ["'standard' | 'ghost'", "'standard'", 'Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar)'],
    size: [...FIELD_SIZE_DOC.slice(0, 2), `${FIELD_SIZE_DOC[2]}; the list follows it`],
    textSize: FIELD_TEXT_DOC,
    caption: ['ReactNode', null, 'The only text under the field: a gray hint, and with `status` a colored message'],
    status: [
      "'error' | 'warning' | 'success'",
      null,
      'Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green',
    ],
    prefix: ['ReactNode', null, 'Prefix before the value'],
    suffix: ['ReactNode', null, 'Suffix after the value'],
    startIcon: ['ReactNode', null, 'Icon at the start of the field (24px)'],
    multiple: ['boolean', 'false', 'Several options can be selected; on a phone the sheet gets an Apply button'],
    selectAll: ['boolean', 'false', 'Multiple only: a "Select all" / "Remove all" row above the options'],
    disabled: ['boolean', 'false', 'Disabled state'],
    loading: ['boolean', 'false', 'Loading state: a skeleton instead of the content, input is blocked'],
    modal: ['boolean', 'true', 'Block the page behind the open list'],
    open: ['boolean', null, 'Open state (controlled)'],
    defaultOpen: ['boolean', 'false', 'Initially open'],
    onOpenChange: ['(open: boolean, details) => void', null, 'Called when the list opens or closes'],
    mobileDialogProps: ['Record<string, unknown>', null, 'Settings of the Dialog used instead of the dropdown below 768px'],
    className: ['string', null, 'Extra class on the outer wrapper (merged)'],
    ref: ['Ref<HTMLButtonElement>', null, 'Ref to the trigger button (`<button role="combobox">`)'],
  },
);
