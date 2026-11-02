# Form

The layout of a form: fields in rows with one gap in both directions, rows of one to four columns, and sections with a heading

The layout of a form: fields in rows with one gap in both directions

## Usage

**Do**

- Lay a form out with Form: one gap between rows and between columns, so the distance is the same in both directions
- Put fields that belong together in a FormRow (city and country, expiry and CVC); use a ratio such as [2, 1] for a long field and a short one
- Group a long form in FormSections with a heading; the sections stand at the group distance

**Don't**

- Space the fields of one form with different gaps, or give a field a margin (D18)
- Put more than four fields in a row, or fields of very different heights side by side
- Build the rows with a Stack and a Grid of your own: the gaps drift apart

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `gap` | `number` | `4` | The one gap of the form, between rows and between columns, in steps of 4px (4 is 16px). Sections of a form stand at the group distance |
| `as` | `ElementType` | `'form'` | The element: a form, or a div when the form is only a part of a bigger one |
| `children` | `ReactNode` | — | Fields (a field alone takes a whole row), `FormRow` for fields side by side, `FormSection` for a titled group |

## Examples

- One Gap

Live page: https://baseuikit.vercel.app/#/components/form
