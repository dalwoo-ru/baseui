import { cx, useRef, useMemo, useId } from '../react.js';
import { FormContext } from '../use-field-validation.js';
import { describe } from '../doc.js';
import { ControlSizeContext } from '../control-size.js';

/**
 * A form: its fields, in rows, at one distance from each other. The form owns the space (one gap, `--bui-form-gap`), the fields own nothing:
 * the distance between two rows is the distance between two columns, because both are the same gap, so a form cannot have a 12px here and a 20px there.
 * The form gives its controls the tier of its fields (56px), so a button beside a field, or a button that closes the form, is as high as the fields (rule D15).
 * A form is `novalidate`, always: the errors are the ones of the fields (their status and caption, `useFieldErrors`), never the bubble of the browser (rule U16).
 */
export function Form({ as = 'form', className, style, children, onSubmit, onFormSubmit, errors, validationMode, actionsRef, ...rest }) {
  const Tag = as;
  const el = useRef(/** @type {HTMLElement | null} */ (null));
  const fieldsOf = (name) => [...(el.current?.__buiFields || [])].filter((f) => f.has() && (name === undefined || f.name === name));
  /** Checks the fields (all, or the one that has this name): the first wrong one in the order of the page gets the focus. Resolves to whether all are right. */
  const validate = async (name) => {
    const fields = fieldsOf(name);
    const ok = await Promise.all(fields.map((f) => f.check()));
    const wrong = fields.filter((f, i) => !ok[i]).sort((x, y) => (x.el.compareDocumentPosition(y.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    if (wrong.length) wrong[0].el.querySelector('input, textarea, select, button, [tabindex]')?.focus();
    return !wrong.length;
  };
  if (actionsRef) actionsRef.current = { validate: (name) => { validate(name); } };
  // A submit validates the fields that have a `validate`: every one is checked, the first wrong one gets the focus, and `onSubmit` and `onFormSubmit` run only when all are right.
  // A form with no such field and no `onFormSubmit` submits as any form does.
  const submit = (e) => {
    const form = e.currentTarget;
    if (!fieldsOf().length && !onFormSubmit) { onSubmit?.(e); return; }
    e.preventDefault();
    validate().then((ok) => {
      if (!ok) return;
      onSubmit?.(e);
      if (onFormSubmit) {
        const values = {};
        for (const [key, value] of new FormData(form)) values[key] = key in values ? [].concat(values[key], value) : value;
        onFormSubmit(values, { event: e.nativeEvent });
      }
    });
  };
  const context = useMemo(() => ({ errors, mode: validationMode }), [errors, validationMode]);
  return (
    <ControlSizeContext.Provider value="lg">
      <FormContext.Provider value={context}>
        <Tag ref={el} data-slot="form" className={cx('bui-form', className)} style={style} noValidate={as === 'form' ? true : undefined} onSubmit={as === 'form' ? submit : onSubmit} {...rest}>
          {children}
        </Tag>
      </FormContext.Provider>
    </ControlSizeContext.Provider>
  );
}
describe(Form, 'The layout of a form: fields in rows with one gap in both directions, rows of one to four columns, and sections with a heading', {
  errors: ['Record<string, string | string[]>', null, 'Errors that come from outside, usually the server, by the `name` of a field: the field shows its error in its caption until its value is changed (`{ email: "This email is taken" }`)'],
  validationMode: ["'onSubmit' | 'onBlur' | 'onChange'", "'onSubmit'", 'When the `validate` of the fields runs, for the fields that do not say it themselves'],
  onFormSubmit: ['(values: Record<string, any>, details: { event: Event }) => void', null, 'Called when all the fields are right, with the values of the form by `name` (the fields that have no `name` are not in it). The form does not reload the page'],
  actionsRef: ['RefObject<{ validate: (name?: string) => void }>', null, 'Lets you check the fields from your code: `validate()` all of them, `validate("email")` one'],
  onSubmit: ['(event) => void', null, 'Called at the submit. When a field has a `validate`, the form checks every field first, puts the focus on the first wrong one and calls this only when all are right'],
  as: ['ElementType', "'form'", 'The element: a form, or a div when the form is only a part of a bigger one. A form is always novalidate: show errors with the status and the caption of the fields (`useFieldErrors`), not with the bubble of the browser'],
  children: ['ReactNode', null, 'Fields (a field alone takes a whole row), `FormRow` for fields side by side, `FormSection` for a titled group'],
});

/** A row of fields side by side: equal columns by default, or a ratio. The row is one column when the form is narrower than 360px. */
export function FormRow({ columns, stack = 'narrow', align = 'start', className, style, children, ...rest }) {
  const count = columns == null ? Math.min(4, Math.max(1, [].concat(children).filter(Boolean).length)) : Array.isArray(columns) ? columns.length : columns;
  const template = Array.isArray(columns) ? columns.map((n) => `minmax(0, ${n}fr)`).join(' ') : `repeat(${count}, minmax(0, 1fr))`;
  return (
    <div data-slot="form-row" data-stack={stack === 'never' ? 'never' : undefined} className={cx('bui-form__row', className)} style={{ gridTemplateColumns: template, alignItems: align === 'center' ? 'center' : undefined, ...style }} {...rest}>
      {children}
    </div>
  );
}
describe(FormRow, 'Fields side by side with the gap of the form. Equal columns, or a ratio such as [2, 1]; one column when the form is narrower than 360px', {
  columns: ['number | number[]', 'the number of fields', 'How many equal columns (1 to 4), or the shares of each column: `[2, 1]` is two thirds and one third'],
  align: ["'start' | 'center'", "'start'", 'Across the row: fields start at the top; `center` centers a choice control (a switch, a checkbox) beside a field'],
  stack: ["'narrow' | 'never'", "'narrow'", 'Below 360px of form width the fields stack; `never` keeps them side by side (a card expiry and its code)'],
  children: ['ReactNode', null, 'The fields of the row'],
});

/** A titled group of fields: the heading stands close to its fields, and the sections of a form stand apart from each other. */
export function FormSection({ title, titleAs: Title = 'h2', as = 'fieldset', className, children, ...rest }) {
  const Tag = as;
  const titleId = useId();
  return (
    <Tag data-slot="form-section" className={cx('bui-form__section', className)} aria-labelledby={title != null ? titleId : undefined} {...rest}>
      {title != null && <Title id={titleId} className="bui-form__title">{title}</Title>}
      <div className="bui-form__fields">{children}</div>
    </Tag>
  );
}
describe(FormSection, 'A group of fields, with a heading or without one, inside a Form. The fields keep the gap of the form; when a form has sections, everything in it is in a section, so the distances stay one set', {
  title: ['ReactNode', null, 'The heading of the group; without it the section is only a group of fields'],
  titleAs: ['ElementType', "'h2'", 'The heading element: h2 under the h1 of the page, h3 inside a section that has an h2'],
  as: ['ElementType', "'fieldset'", 'The element of the group'],
  children: ['ReactNode', null, 'Fields and rows'],
});
