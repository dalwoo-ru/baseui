# Password Input

A password field: a Text Input with the text hidden and a button that shows it. It takes the props of the Text Input, apart from `action` and `type`

A text field with the text hidden and a button that shows it

## Usage

**Do**

- Use it for every password, with `autoComplete="current-password"` to sign in and `"new-password"` to choose one
- Say the rule of a new password next to the field, with `validate` or a caption

**Don't**

- Make a password from a Text Input with `type="password"`
- Ask the password twice with no way to show it: the button is there for that

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | `'Password'` | The name of the field |
| `showLabel` | `string` | `'Show password'` | The accessible name of the button while the password is hidden |
| `hideLabel` | `string` | `'Hide password'` | The accessible name of the button while the password is shown |
| `onVisibleChange` | `(visible: boolean, details: { reason: string; event?: Event }) => void` | — | Called when the button shows or hides the password |
| `autoComplete` | `string` | `'current-password'` | What the browser may fill: `current-password` to sign in, `new-password` to choose one |
| `disabled` | `boolean` | `false` | Disabled state |
| `ref` | `Ref<HTMLInputElement>` | — | Ref to the input element itself |

## Examples

- Basic
- Validation

Live page: https://baseuikit.vercel.app/#/components/password-input
