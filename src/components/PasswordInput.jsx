import { useRef, useCallback, useState } from '../react.js';
import { TextInput } from './TextInput.jsx';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { describe } from '../doc.js';

/**
 * A password field: the Text Input with the text hidden and a button that shows it. The button is at the end of the field, and shows while the field is in focus or has a character.
 * It takes the props of the Text Input (its look, label, status, caption, `validate`), but not its `action`: this place is the button. Give the browser the right `autoComplete`
 * (`current-password` to sign in, `new-password` to choose one).
 */
export function PasswordInput({ label = 'Password', showLabel = 'Show password', hideLabel = 'Hide password', onVisibleChange, disabled, ref, ...rest }) {
  const [shown, setShown] = useState(false);
  const control = useRef(null);
  const setRef = useCallback((el) => {
    control.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  }, [ref]);
  // the button keeps the focus in the field and the selection where it was
  const toggle = () => {
    const next = !shown;
    setShown(next);
    onVisibleChange?.(next, { reason: 'trigger-press', event: undefined });
    const el = control.current;
    if (el instanceof HTMLInputElement) {
      const { selectionStart: a, selectionEnd: b } = el;
      requestAnimationFrame(() => el.setSelectionRange(a, b));
    }
  };
  const button = (
    <button type="button" className="bui-input__icon-button bui-input__revealable" aria-label={shown ? hideLabel : showLabel} aria-pressed={shown} onMouseDown={(e) => e.preventDefault()} onClick={toggle}>
      <BuiltinIcon name={shown ? 'eyeOff' : 'eye'} size={24} />
    </button>
  );
  return <TextInput autoComplete="current-password" {...rest} label={label} disabled={disabled} ref={setRef} type={shown && !disabled ? 'text' : 'password'} action={disabled ? 'none' : button} />;
}
describe(PasswordInput, 'A password field: a Text Input with the text hidden and a button that shows it. It takes the props of the Text Input, apart from `action` and `type`', {
  label: ['ReactNode', "'Password'", 'The name of the field', 'Label'],
  showLabel: ['string', "'Show password'", 'The accessible name of the button while the password is hidden', 'Control'],
  hideLabel: ['string', "'Hide password'", 'The accessible name of the button while the password is shown', 'Control'],
  onVisibleChange: ['(visible: boolean, details: { reason: string; event?: Event }) => void', null, 'Called when the button shows or hides the password', 'Control'],
  autoComplete: ['string', "'current-password'", 'What the browser may fill: `current-password` to sign in, `new-password` to choose one', 'Control'],
  disabled: ['boolean', 'false', 'Disabled state', 'State'],
  ref: ['Ref<HTMLInputElement>', null, 'Ref to the input element itself', 'Other'],
});
