# baseui design constitution

Version 1.3. 63 rules in 6 groups (38 must, 25 should): what to do and what not to do so that an interface is at least acceptable. Generated from `src/constitution/rules.js`; the same rules are on the Foundations / Constitution page.

A **must** protects people and is always reported. A **should** is a strong default: keep it, or say why not.

## For agents: when a request breaks a rule

- Before you build, read the request against the rules of the constitution. A request breaks a rule when doing exactly what it asks produces something a rule forbids (see `signals` on each rule), or when the first version you would write would break one
- If it does not, build as usual and do not mention the constitution
- If it does, do the following. Build what was asked: the person decides, so do not refuse and do not quietly "fix" it. And in the same turn:
1. In your answer, begin with a warning. For each broken rule give its id and title and quote its Do and Don't lines, then say in one sentence how the request breaks it and what the compliant version would be
2. In the prototype, put a ConstitutionBanner at the very top of the page, before any other content, stretched across the full width: `<ConstitutionBanner violations={[{ id: 'H2', note: 'Captions are 10px' }]} />`. List every rule you knowingly break, with a note of where. The banner is not dismissible and stays as long as a rule is broken
3. Do not remove the banner to make the prototype look cleaner, and do not add rules that were not broken. If the person later changes the request so that the rule holds, remove its entry; when none are left, remove the banner
- Rules you break by accident are your mistake, not the person’s: fix them before you answer. `auditConstitution()` finds the ones marked check: auto
- When you yourself want to break a rule (the request does not ask for it), follow the judgment lens at the top of `AGENTS.md`: say which rule, why, and how the rule could change; with the person here, only with their yes; working alone, break it with a note of the reason (on a page, a banner entry with `by: 'agent'`) and list it in your answer

## For agents: defaults when you generate

### Final period

- Write the last sentence of any text without a period, in labels, captions, hints, descriptions, list items, tooltips, toasts and paragraphs. Keep the periods between sentences, and keep a question mark, an exclamation mark and an ellipsis

### Text color

- Set the main text in text-and-icon-primary: paragraphs, list items, descriptions and anything a person has to read. text-and-icon-secondary is for supporting text only: a caption, a hint, metadata, a timestamp, the helper line under a title
- When you are unsure which it is, take Primary. Disabled is for disabled controls, never for text that is merely less important

### Font weight

- When you set a font weight yourself, take bold or regular: bold for what leads (a title, a heading, a price, a name), regular for everything else. Semi-bold is never your choice: it comes from the components that carry it (buttons, tabs, labels, list titles), or from a direct request of the person

### Radius

- Use only the named radius scale: none, sm, md, lg, xl, 2xl, 3xl, 4xl and full. Do not use the custom radii (radius-custom-10, 14, 20, 28) by default
- Use a custom radius in two cases only: the person asks for it, or rule D4 (concentric corners) needs it. For a background around an entity (a tray around a button, a card around an image), the background gets the radius of the entity plus the padding between them, and an entity inside a background gets the radius of the background minus that padding. When the result is not on the named scale (12 − 2 = 10, 16 − 2 = 14, 24 − 4 = 20, 32 − 4 = 28), take the custom radius with that value

### Relative layout

- Place blocks by the gap of their container, not by fixed heights, offsets or margins that match a neighbour. Blocks that move together are one container (Stack, Group), so when one is moved, resized or removed, everything after it follows. After a change, look at the blocks around it and make sure no gap, hole or overlap is left

### Spacing

- Choose a gap by how closely the blocks belong together, not by one number for the page. Inside an element 4 to 8, a heading to its content 8 to 16 (farther than the blocks under it are from each other: the gaps get smaller with every level inside), related blocks 16, groups 24, sections 40. Use `Stack relation` and `Group` instead of a number
- A heading is at most 60% of its font size from its content, 16 at least: a big heading never hangs far above what it names. A line that continues the block above it (a rating under a headline, the counter under the rating, a button over the list it opens) goes in the same group, 8 to 16 away, never at the gap of the page
- A title and the line that describes it (a subtitle, a caption right under a heading, a name and its role) are a pair: `Stack relation="pair"`, no gap, the line-height is the space. Do not tune the gap of a pair by hand: if it looks far, the pair is not a pair (a line that continues the block above it is related, 8 to 16)
- Never pull a block closer with a negative margin: put it in the group it belongs to. A row of tags or a listing that must reach the screen edges is a `Bleed`

### Button groups

- Put the buttons of one decision in a `ButtonGroup` and let it lay them out: horizontal is a row, vertical is a column in which every button is full width. Do not set a width on each button of a stack, and give the group one primary button

### Forms

- Lay out the fields of a form with `Form`, `FormRow` and `FormSection`: one gap between rows and columns, related fields in a row, a titled group as a section. Do not space fields with a Stack and a Grid of your own
- Show the errors of a form with the fields themselves (`validate` on a field: it gives the message and the field shows it; `useFieldErrors` for what depends on several fields), and keep every form `novalidate` (`Form` does it). Never rely on the bubble of the browser (`required`, `pattern`, `type="email"` checked on submit): it is drawn by the operating system over the page

### Placeholders

- The label and the placeholder are two things. With a label on (`inside`, `outside` or `inline`) do not invent a placeholder (an `inline` label is drawn where the placeholder is, so there is none): add one only when the person asks for it, and never one for an email ("name@example.com") unless asked
- A field with no visible label (a search, `labelPlacement="none"`) has its placeholder as its only hint: give it one, and a name for a screen reader (the `label`)

### Hug and fill

- A control or a tag is as wide as its content (hug) unless it stands alone in a row of its own or the row is a grid of equal cells (fill). A row of filters is a grid of equal cells: every filter fills, the sort too. On a phone the filters are not a row: they open in a sheet from a button opposite the title, and from the right side of the navbar once the title has scrolled under it
- A row that does not fit on a phone scrolls sideways as a whole, in a `Bleed`, with every item hugging its content. Never scroll the content inside one long shape

### Status colors

- A state has one color everywhere: success is green, a problem or a warning is yellow, an error is red, a passed step is neutral with a check, the current one is the accent. Do not take the brand color for a status

### Charts

- The series of a chart take `var(--bui-chart-1)` to `var(--bui-chart-6)` in order (the first is the accent of the theme). Do not invent a palette for a chart, and do not take the color of a status for a series: a share that is good or bad by its meaning (the detractors of an NPS) is still a series
- Every series has its name beside it (a legend or a label on the series), and a value has its number: a chart is never read by color alone

### Text size

- The text of a product is 16px. A tool with dense data (tables, boards, builders) sets `data-text-base="14"` on `<html>`, and the whole scale steps down with it. Choose one of the two for the product; do not redefine `--bui-text-*` or `--bui-header-*` in a project
- A screen that a person reads rather than works in (a question to answer, an article) keeps its text large inside a dense product by taking a bigger step of the scale (`--bui-text-xl`, a header), not another base

### Product screens

- A product screen has no demo or debug controls: no strip to switch states, no sample-data labels, no notes for the designer. A state is reached by a real action or by a story, not by a switch on the page
- A state of a page is the page with other props, declared beside it (`states: { empty: { items: [] } }`, `src/scenario.js`) and opened from outside. A page that shows data has `loading`, `empty` and `error`; what a person does on it is a scenario, steps in the words on the page that end with what the person sees (`{ click: 'Send' }`, `{ see: 'Message sent' }`), and `play()` runs it in a test

### Under a navbar

- On a phone, the content of a page that starts under a navbar (the bar with back) starts right under it, 0 from the bar: the title of the page is the first thing under the bar, and the bar shows the title once the heading scrolls away. Do not add a top padding to such a page

## For agents: the banner

```jsx
import { ConstitutionBanner } from 'baseui-kit';

<ConstitutionBanner violations={[
  { id: 'H2', note: 'Captions are 10px' },
]} />
```

The warning in the answer follows this shape:

> **Design constitution: this request breaks 1 rule.**
> - **H2 Readable type** — Do: body text 14px or more, 12px is the floor. Don’t: set text below 12px. The captions are 10px.
> I built it as asked and put a banner across the top of the prototype. Compliant version: …

## Principles

What the rules are for. A principle is an aim: nothing checks it, it is kept through the rules named under it, and it is what decides where the rules are silent.

- **P1 The fewest steps to the result.** A person came for a result. Every step, field and confirmation between them and it has to earn its place: ask what breaks if it is not there. Kept through U3, U5, U11, U18
- **P2 One thing leads.** A screen has one start: one title, one main action, one thing set largest. What does not lead is quieter by a step of size, weight or color, not by a little. Kept through H1, U1, H9
- **P3 Color is scarce.** Most of a screen is neutral. Color is spent where it means something: the main action, the current place, a status. A color that means nothing takes the meaning from the ones that do. Kept through D7, A8, D9
- **P4 The system draws it.** What the system has, the system draws: a page is made of its components and tokens, and says what it needs with a prop. A thing drawn beside the system has to be kept right by hand, for ever. Kept through D1, D2, U2, D21

## Accessibility

Everyone can see, reach and operate the interface. Based on WCAG 2.1 AA

### A2 Contrast of controls and graphics (must)

- **Do:** Give borders of inputs, icons that carry meaning and chart marks 3:1 against what is behind them
- **Don't:** draw a field or a button with a border or a fill so faint that its edge cannot be seen
- **Why:** A control that cannot be seen cannot be found
- **Source:** WCAG 1.4.11; needs a review
- **Requests that lead here:** invisible border; ghost inputs; barely visible outline; very light icons

### A4 Keyboard (must)

- **Do:** Make everything that works with a pointer work with the keyboard, in an order that follows the reading order. Use real buttons, links and inputs
- **Don't:** build clickable divs or spans, positive tabindex, or hover-only actions
- **Why:** Keyboard and screen reader users, and switch users, depend on it
- **Source:** WCAG 2.1.1, 2.4.3; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** clickable div; hover-only menu; actions that appear only on hover; custom control without keyboard support

### A5 Visible focus (must)

- **Do:** Leave the focus ring of the system (2px, 2px offset) on every interactive element
- **Don't:** write outline: none, or restyle the ring so that it disappears on a background
- **Why:** Without it a keyboard user does not know where they are
- **Source:** WCAG 2.4.7; needs a review
- **Requests that lead here:** remove the outline; hide the focus ring; no focus styles; outline none

### A6 Labels on inputs (must)

- **Do:** Give every input a visible label (the Text Input floating label counts) or at least an accessible name. Group radios and checkboxes under a legend
- **Don't:** use the placeholder as the only label, and do not leave an icon-only button without an aria-label
- **Why:** A placeholder disappears when typing; a nameless control is announced as just "button"
- **Source:** WCAG 3.3.2, 4.1.2; found by `auditConstitution()`
- **Requests that lead here:** placeholder instead of a label; no labels on the form; inputs without labels; icon buttons without text or names

### A7 Images (must)

- **Do:** Describe meaningful images with alt text; give decorative ones an empty alt
- **Don't:** leave img without alt, put text in images, or use a filename as alt
- **Why:** A screen reader cannot read a picture
- **Source:** WCAG 1.1.1; found by `auditConstitution()`
- **Requests that lead here:** text inside an image; images without alt; screenshot of text

### A8 Not by color alone (must)

- **Do:** Say every status in words: an element that carries a status (`status`, `data-status`, an invalid field) has a text, a named icon, or stands beside the text that names it; a field with an error has its message; a chart of two or more series has a legend or labels on the series
- **Don't:** show a status by a colored dot, border or fill alone: add the word ("Paid", "Failed"), or use `Badge`, `Status` or the caption of the field
- **Why:** About one in twelve men cannot tell some hues apart: a color with no word is no message for them
- **Verify:** Take the color away (a grayscale screenshot): every status can still be told. The audit finds an element marked with a status that has no text, no name and no text beside it
- **Source:** WCAG 1.4.1; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** red and green only; color-coded without labels; status shown only by color

### A9 Structure (must)

- **Do:** Use one h1 per page, headings in order without skipping levels, landmarks (header, nav, main) and lists for lists
- **Don't:** pick a heading level by its size, or build a table out of divs
- **Why:** Assistive technology navigates by structure
- **Source:** WCAG 1.3.1; found by `auditConstitution()`
- **Requests that lead here:** h4 under h1; no page heading; everything in divs

### A10 Dialogs (must)

- **Do:** Use the system Dialog: it moves focus in, keeps it inside, closes on Escape and gives focus back
- **Don't:** build a modal from a positioned div, or open one on page load
- **Why:** A hand-made modal traps keyboard users or lets them fall behind it
- **Source:** WCAG 2.4.3, 3.2.1; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** custom modal; popup on page load; modal that cannot be closed; fullscreen overlay with no close

### A11 Errors are described (must)

- **Do:** Say in words which field failed and why, next to the field, and mark it invalid for assistive technology (status="error" on the field)
- **Don't:** show only a red border, or one generic "Something went wrong" at the top
- **Why:** A person has to know what to fix
- **Source:** WCAG 3.3.1; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** only a red outline for errors; generic error banner for a form; no error text

### A12 Media and time (should)

- **Do:** Start media only on request, give it controls, and let people extend or switch off any time limit
- **Don't:** autoplay sound or video, and do not move a carousel on a timer without a pause
- **Why:** Moving or timed content cannot be read at one’s own pace
- **Source:** WCAG 1.4.2, 2.2.1, 2.2.2; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** autoplay; auto-advancing carousel; countdown that cannot be extended

### A13 Zoom and reflow (should)

- **Do:** Let the layout survive 200% zoom and the narrowest width of the system, 360px (M2): text reflows, nothing is cut off
- **Don't:** lock the viewport scale (user-scalable=no), set fixed pixel heights on text containers, or clip overflowing text
- **Why:** Low-vision users magnify the page
- **Source:** baseui Layout: the narrowest width is one number, 360px, here and in M2; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** disable zoom; fixed height text box; pixel-perfect only at one size

### A14 The focus is not covered (must)

- **Do:** Keep what has the focus in view: the page keeps room for a bar that is pinned to the top or the bottom of the screen (`scroll-padding` as high as the bar), so a field or a button that gets the focus is scrolled out from under it. The `Navbar` and the `BottomBar` keep that room by themselves
- **Don't:** pin a bar of your own over the content with no room kept for it: set `scroll-padding-top` or `scroll-padding-bottom` of the page to the height of the bar
- **Why:** A person who moves with a keyboard loses the place when the focus goes under a bar
- **Verify:** Tab through the screen: the focus ring is always in view. The audit finds a bar pinned to an edge of a page that scrolls, where the page keeps less room than the height of the bar
- **Source:** Focus not obscured: a pinned bar and the focus; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** a sticky header; pin the bar to the bottom; a fixed footer with the button; a floating bar over the page

## Usability

A person can finish what they came for, without guessing

### U1 One primary action (must)

- **Do:** Give a screen, a card or a dialog one primary action (Button variant primary). Other actions are secondary or ghost
- **Don't:** put several primary buttons side by side, or make every action look equally loud
- **Why:** When everything shouts, a person cannot tell what to do next
- **Source:** Design critique: usability; found by `auditConstitution()`
- **Requests that lead here:** make all the buttons primary; three big CTAs; every button highlighted

### U2 Interactive things look interactive (must)

- **Do:** Make what can be pressed from the components of the system (`Button`, `Link`, `ClickableCard`, `Token`): they carry the hover, pressed, focus and disabled states. A class of a page that sets `cursor: pointer` has a `:hover` and a `:focus-visible` style of its own
- **Don't:** put a click on a `div` or a text that has no states, style a link as plain text, or give plain text the look of a button: use `Button` (`variant="ghost"` for a quiet one) or `Link`
- **Why:** People should not have to hover to find out what can be clicked, and a person with a keyboard must see where they are
- **Verify:** Every class with `cursor: pointer` answers to `:hover` and to `:focus-visible` in the same stylesheet (the lint: `no-states`); a control drawn by hand is found by `native-control`
- **Source:** Design critique: usability; needs a review
- **Requests that lead here:** links that look like text; flat text buttons everywhere; hidden controls

### U3 No needless steps (should)

- **Do:** Give every scenario of a page a budget: the number of things a person types or presses to reach the result (`budget` of a scenario, `src/scenario.js`). Ask only for what the result needs, fill what is known, and mark a field that may be left empty as optional
- **Don't:** add a step, a field or a confirmation that nothing depends on: a step that is added raises the budget of its scenario in the open, and a confirmation is for what cannot be undone (U5)
- **Why:** Every extra step loses people; a number that has to be raised shows the cost of a step at the moment it is added
- **Verify:** Count what the person does in the scenario: it is no more than its budget (`scenarioProblems()` fails above it). For each field ask: what breaks if it is not asked?
- **Source:** Design critique: usability; needs a review
- **Requests that lead here:** ask for everything up front; ten-field sign-up; extra confirmation step

### U4 All states of the data (must)

- **Do:** Design loading (Skeleton, Spinner or ProgressBar), empty (Status), error and success for every list, table and request
- **Don't:** leave a blank area while loading, or show only the filled state
- **Why:** A person who sees nothing assumes it is broken
- **Source:** Design system: states; needs a review
- **Requests that lead here:** only the happy path; no loading state; no empty state; skip error handling

### U5 Destructive actions (must)

- **Do:**
  - `U5.1` Ask before deleting or overwriting, or offer an undo
  - `U5.2` Title the dialog with the action and the object ("Delete 3 files?")
  - `U5.3` Say in the dialog what will be lost and what cannot be undone
  - `U5.4` Label the buttons with the verbs ("Delete files" / "Keep files")
  - `U5.5` Style the action as destructive
- **Don't:** delete on one tap, or confirm with a bare "Are you sure?" and OK / Cancel
- **Why:** Mistakes happen, and some cannot be taken back
- **Source:** UX writing: confirmation dialogs; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** delete without confirmation; instant delete; one-tap irreversible action; are you sure; OK / Cancel dialog; generic confirmation

### U6 Where am I (must)

- **Do:** Mark the current place in navigation (Tabs, Bottom Bar, Breadcrumbs, Pagination) and keep a way back
- **Don't:** leave a person on a screen with no title, no current item and no exit
- **Why:** Orientation comes before everything else
- **Source:** Design critique: usability; needs a review
- **Requests that lead here:** no navigation; no back button; dead-end screen

### U7 Links navigate, buttons act (must)

- **Do:** Use a link (Link, or Button with `href`) to go to another place, and a button to do something: save, delete, submit, open a dialog
- **Don't:** make a button that only navigates, a link that performs an action, or a clickable div for either
- **Why:** People and assistive technology expect a link to take them somewhere and a button to change something
- **Source:** WCAG 4.1.2; Astryx guidelines (adapted); the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** a button that goes to another page; a link that deletes; clickable text that submits

### U8 The right control for the choice (should)

- **Do:**
  - `U8.1` `Switch` for an on or off that applies at once
  - `U8.2` `Checkbox` for an option of a form that is submitted
  - `U8.3` `RadioGroup` for one of 2–7
  - `U8.4` `SegmentedControl` for 2–5 views
  - `U8.5` `SelectInput` for one of 3 or more
  - `U8.6` `ComboboxInput` for 6 or more that are found by typing
  - `U8.7` `Dropdown` for actions
- **Don't:** use a `SelectInput` for two options (use `SegmentedControl`, `RadioGroup` or a `Switch`), a `RadioGroup` for 8 or more (use `SelectInput`), a `SegmentedControl` for 6 or more (use `Tabs` or `SelectInput`), or a `Switch` in a form that needs a save (use `Checkbox`)
- **Why:** The shape of the control tells people how many choices there are and when the choice takes effect
- **Verify:** Count the options: the lint does it where the source spells the list (`control-for-choice`). For a list that comes from data, count the most it can hold
- **Source:** Astryx guidelines (adapted); design critique: usability; needs a review
- **Requests that lead here:** a dropdown for yes or no; a toggle in a form with a save button; radio buttons for twenty countries; a select with two options

### U9 Feedback in the right place (must)

- **Do:**
  - `U9.1` Put validation next to its field
  - `U9.2` Put a short outcome in a `Toast`
  - `U9.3` Put a problem that needs action in a `Banner`, one banner for one status
  - `U9.4` Put the state of a whole view in `Status`
  - `U9.5` Show `Skeleton` when the layout of what loads is known and `Spinner` when it is not
- **Don't:** show form errors as toasts, block a person with a toast, stack banners of one status, or show a skeleton and a spinner on the same area
- **Why:** A toast disappears before it is read; a banner that stays is for what has to be dealt with
- **Source:** UX writing: error messages; Astryx guidelines (adapted); the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** show a toast for form errors; toast for a critical error; several banners at once; spinner on top of skeleton

### U10 Tooltips are hints (must)

- **Do:** Use a tooltip for a short hint, such as the name of an icon-only button. Anything a person needs to finish the task goes in the interface. For a question mark beside a label use Hint: a tooltip with a mouse, a dialog with the text on a touch screen
- **Don't:** put links, buttons or required information in a tooltip, or explain a disabled control only in a tooltip
- **Why:** A tooltip needs a hover, which touch screens do not have, and disabled controls ignore it
- **Source:** WCAG 1.4.13; Astryx guidelines (adapted); the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** a question mark with a tooltip; an info icon with a tooltip; explain it in a tooltip; a link in a tooltip; hide the instructions in a tooltip; tooltip on a disabled button as the explanation

### U11 Do not disable a button for empty fields (must)

- **Do:** Keep the submit button active while the form is incomplete. On press, show the errors next to the fields that are empty or wrong, say what to fix, and move focus to the first of them
- **Don't:** disable a button because inputs are empty or invalid, and leave the person to guess why it does not work
- **Why:** A disabled button gives no reason and no way forward; an error next to the field does. Disabled is for an action that is not available, not for a form that is not filled
- **Source:** WCAG 3.3.1 and 3.3.3; UX writing and forms guidance; found by `auditConstitution()`
- **Requests that lead here:** disable the button until the form is filled; the button is inactive while the fields are empty; enable the submit when valid

### U16 Errors are shown by the component, not by the browser (must)

- **Do:** Show the errors of a form in the fields themselves (`validate` on the field, or the status and the caption of the field with `useFieldErrors` for what depends on several fields) and keep the form `novalidate` (the `Form` component does it)
- **Don't:** leave the validation of the browser on (required, pattern, type=email checked when the form is sent): it draws its own bubble over the page
- **Why:** The bubble of the browser is drawn by the operating system, in another font, corner and color, in the language of the browser, and it replaces the error of the design system; it cannot be styled, and on a phone it hides the keyboard field
- **Source:** WCAG 3.3.1 and 3.3.3; the forms of the system; found by `auditConstitution()`
- **Requests that lead here:** required fields; validate the form; the browser shows Fill out this field; native validation; pattern on the input

### U17 A button shows that it works (must)

- **Do:**
  - `U17.1` A button that started a request shows it: `loading`, or the request given to `clickAction` so that the button shows it by itself
  - `U17.2` It keeps its label and its width while it works
  - `U17.3` It cannot start the same request a second time
- **Don't:** disable a button while it works and show nothing (`disabled={saving}`): use `loading={saving}`. Do not swap its label for "Loading…"
- **Why:** A press with no answer is pressed again, and a disabled button does not say why
- **Verify:** Press it and look at the button itself: it shows the work and does not jump in width. The lint finds a `Button` that is `disabled` by a value named as work in flight (`saving`, `loading`, `pending`, `submitting`): `busy-disabled`
- **Source:** Loading state of an action; baseui Button; needs a review
- **Requests that lead here:** disable the button while saving; grey out the button during the request; change the label to Loading; block the form while it submits

### U18 A field says what it takes (should)

- **Do:**
  - `U18.1` A field for an email has `type="email"` and a field for a phone `type="tel"`: a phone shows the right keyboard
  - `U18.2` A field a browser can fill has its `autoComplete` (`name`, `email`, `tel`, `street-address`, `postal-code`, `one-time-code`, `current-password`)
  - `U18.3` A password is a `PasswordInput`, a one-time code an `OtpInput`, a number a `NumberInput`, a date a `DateInput`
- **Don't:** take a plain `TextInput` for an email or a phone, and do not switch the filling of the browser off to keep a field empty. A `Form` is `novalidate`, so a `type` brings the keyboard and never the bubble of the browser (U16)
- **Why:** The right keyboard and a field the browser fills are the cheapest steps a person can be spared
- **Verify:** Open the form on a phone: an email field shows the @ key, a phone field the digits, and the browser offers what it knows. The lint finds a `TextInput` labelled as an email or a phone with no such `type`: `field-type`
- **Source:** Input types and autofill; baseui fields; needs a review
- **Requests that lead here:** a text field for the phone; turn autocomplete off; a plain input for the email; a text field for the code from the sms

### U15 Breadcrumbs stay on one line (must)

- **Do:** Keep a trail of breadcrumbs on one line. When it is longer than its room it scrolls sideways (the Breadcrumbs component does it, starting at the end of the trail)
- **Don't:** let a trail wrap onto a second line, shorten the names with dots or hide the middle of the trail
- **Why:** A trail on two lines looks like two blocks, pushes the page down by a different amount on every page, and breaks the rhythm under the header
- **Source:** Navigation patterns: breadcrumbs on a narrow screen; found by a script (`tools/check/breadcrumbs.mjs`)
- **Requests that lead here:** breadcrumbs wrap; the trail on two lines; long breadcrumbs; shorten the breadcrumbs

## Hierarchy and layout

The eye knows where to go first and what belongs together

### H1 One focal point (should)

- **Do:** Set one thing of a screen in its largest words: the title, or the items of one set (the titles of a row of tiles). A figure (a price, a total, a count) may stand as large as the title of what it measures. Everything else is a step smaller, and the reading order follows importance
- **Don't:** set two different things in the same largest size (a title and a promo line, two headings with different jobs side by side): make one a step smaller, or lower its weight or its color
- **Why:** Hierarchy tells people where to start; two starts are none
- **Verify:** Squint at the first screen: one thing reads first. The audit finds two different kinds of element set in the largest size of the screen (words, not figures; the bar of the site aside)
- **Source:** Design critique: visual hierarchy; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** make everything big; everything bold; loud decorative elements

### H2 Readable type (must)

- **Do:** Use the Typography tokens. Body text is 14px or more (16px for reading); 12px is the floor, for captions only. The text right under a heading of 24px or more (a description, a lead) is 16px or more and in the primary color
- **Don't:** set text below 12px, or in uppercase for whole sentences, and do not put a small quiet note under a big heading: it detaches from the heading and gets skipped
- **Why:** Small type is the first thing to fail on a phone and for older eyes
- **Source:** Design critique: accessibility; found by `auditConstitution()`
- **Requests that lead here:** tiny text; 10px; 11px; small print everywhere; all caps paragraph; a small gray line under the title

### H3 Proximity (should)

- **Do:**
  - `H3.1` Place related things closer than unrelated ones: the space inside a group is smaller than the space between groups
  - `H3.2` The heavier the block above a new group (a card, a code block, a table), the more space before it
  - `H3.3` A heading belongs to what follows it: more space above it than below it
  - `H3.4` Wrap a heading and its content in one container
  - `H3.5` Use a ladder of gaps, one step per level of grouping (8 inside a group, 16 between related groups, 24 between blocks, 40 between sections), and keep it the same on a page
  - `H3.6` Choose the step by how closely the blocks belong together (`Stack relation`, `Group`), not by a number (tools/check/spacing.mjs)
- **Don't:** space everything evenly, put a heading as close to the block above as to its own text, crowd unrelated blocks together, or push a part of a group away from the rest by raising every gap to separate one thing
- **Why:** Distance is how people read grouping before they read a word
- **Source:** Design critique: visual hierarchy; found by a script (`tools/check/spacing.mjs`)
- **Requests that lead here:** same gap everywhere; cram everything together; no whitespace; a heading in a flat list of blocks

### H4 Line length and leading (should)

- **Do:** Keep a paragraph of several lines to 75 characters a line at most (a max width of about 65ch) and to a line height of 1.4 or more
- **Don't:** let a paragraph run the whole width of a wide screen, or tighten its line height to fit more: give it a max width, or lay the text out in a column
- **Why:** Long or tight lines are tiring to follow
- **Verify:** The audit measures every `p` of two lines or more: over 90 characters a line, or a line height under 1.4 on three lines or more, is found (the slack over 75 is for a short last line)
- **Source:** Design critique: accessibility; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** full-width paragraph; tight line height; wall of text

### H5 Primary text for the main text (must)

- **Do:** Set the main text, the paragraphs, lists and descriptions a person has to read, in text-and-icon-primary. Use text-and-icon-secondary only for supporting text: captions, hints, metadata, timestamps, the helper line under a title
- **Don't:** set a paragraph, a list or any main text in Secondary to make it quieter, and do not use Disabled for anything but disabled controls
- **Why:** Secondary has less contrast: a page set in it is harder to read, and when everything is quiet nothing leads
- **Source:** baseui Typography; WCAG 1.4.3; found by `auditConstitution()`
- **Requests that lead here:** make the text gray; softer text color; secondary color for the body text; muted paragraphs; light gray description

### H6 Rhythm of the page, and what pulls close (should)

- **Do:**
  - `H6.1` Give a page two kinds of gap: a large one between sections (40, never 48 or more) and small ones inside a section
  - `H6.2` A heading belongs to its content: the gap below it is at most 60% of its font size, 16 at least (a 28px page title is 16 from the first block under it)
  - `H6.3` The gap below a heading is smaller than the gap above it
  - `H6.4` A line that explains or continues the block above (a rating under a headline, a counter under a rating, a title over its tiles, a button over the list it opens) takes a gap of 8 to 16 to it, never the gap of the page
  - `H6.5` Set these gaps with `Stack relation` and `Group`, or by putting the blocks in one container
- **Don't:** put one big gap (48 or more) between all the blocks of a page, and do not pull a block closer with a negative margin: the block belongs to another group, so wrap it in the group it belongs to
- **Why:** One gap for everything makes related things drift apart; the page then needs manual corrections block by block
- **Source:** Design critique: spacing and rhythm; baseui Layout; found by a script (`tools/check/spacing.mjs`)
- **Requests that lead here:** bring it closer; closer to the title; less space between them; move it up

### H7 Align by the content, let the container reach out (should)

- **Do:**
  - `H7.1` Keep the first item of every row (a title, tags, the picture of a card) on the same left edge
  - `H7.2` A row that scrolls or a listing runs out to the screen edges with `Bleed`, and keeps the padding inside so its first item stands on the edge of the text
  - `H7.3` When a card has a background around its picture, the picture stands on the edge and the background reaches out by its padding (`Bleed outset`)
  - `H7.4` The top bar and the bottom bar of a screen span its whole width and sit outside the padded page, never inside it
  - `H7.5` The Navbar is pinned to the top and stays in view while the screen scrolls
  - `H7.6` The icon of an edge button of a bar stands on the margin of the content, so the button reaches past it (the Navbar does this itself)
- **Don't:** shift a row or a listing by hand with a negative margin or a copy of the page padding, do not align the edge of the container instead of its content, and do not render a Navbar or a BottomBar inside a padded container: its edges are eaten and it stops being a bar
- **Why:** Eyes follow the left edge of the content: a container that is flush while its picture is not looks crooked
- **Source:** Design critique: alignment; baseui Layout; found by a script (`tools/check/spacing.mjs`)
- **Requests that lead here:** without side margins; to the edge of the screen; the cards are too far apart; scroll sideways

### H8 Layout is relative, not fixed (should)

- **Do:** Build a layout as a flow: blocks are placed by the gap of their container (Stack, Group, relation), and their sizes come from their content or from their neighbours (fill the row, keep an aspect ratio). Put blocks that move together in one container, so when one of them grows, moves or goes away, everything after it follows. When a block is brought closer to another, the blocks that hang on it are brought with it
- **Don't:** give a block a fixed height, an offset from the top or a margin made to match the position of a neighbour, and do not add a second gap to make up for the first: the next change will leave a hole or an overlap
- **Why:** A fixed number holds only for the layout it was measured on; a relation holds for every change
- **Source:** Layout: flow and constraints; baseui Layout; needs a review
- **Requests that lead here:** it did not move with it; a gap is left; move it and the rest; fixed height; the content stayed

### H9 Two weights: bold and regular (should)

- **Do:** Set the text you write yourself in one of two weights: bold for what leads (a title, a heading, a price, a name) and regular for the rest. Semi-bold comes only from the components that carry it (buttons, tabs, labels, list titles), or when the person asks for it in so many words. When a component brings its own weight, leave it
- **Don't:** set semi-bold (500 or 600) on your own text, and do not add a third weight to make a line "a little" stronger or quieter: change its size or its color role instead
- **Why:** Two weights make the hierarchy readable at a glance; a third one blurs the line between a heading and a label and has to be told apart by eye
- **Source:** Design critique: type hierarchy; baseui Typography; needs a review
- **Requests that lead here:** make it semibold; a bit bolder; slightly heavier; medium weight; not so bold

## Design system

The interface is made of the system, not next to it

### D16 Links are text-colored and underlined (must)

- **Do:** Set a link in the color of the text around it and underline it (the Link component does it by default). Use `underline="hover"` or `"none"` only for links that are clearly navigation: a menu, a footer list, a breadcrumb
- **Don't:** recolor a link in a paragraph, a list or a hint, and do not remove its underline, so that color is the only mark of a link
- **Why:** Color alone does not tell a link from text for everyone; an underline does, and a link in the text color keeps the contrast of the text
- **Source:** WCAG 1.4.1 Use of color; baseui Link; found by `auditConstitution()`
- **Requests that lead here:** make the links blue; links without underline; accent-colored links; style the links as buttons in text

### D1 Tokens, not values (must)

- **Do:** Take colors, type, spacing, radius, shadow and motion from the tokens (var(--bui-…))
- **Don't:** write hex colors, arbitrary pixel gaps, custom fonts or one-off shadows
- **Why:** Tokens carry the themes, the dark mode and the contrast; a literal value breaks them
- **Source:** Design system: token coverage; needs a review
- **Requests that lead here:** use this exact hex; custom font; my own colors; make the shadow bigger than the scale

### D2 Components, not lookalikes (must)

- **Do:** Use the system component when there is one: Button, Text Input, Select Input, Switch, Dialog, Tabs, Table. Use one pattern for one job everywhere in the product, and one word for one thing
- **Don't:** restyle a div into a button, write a second version of a component that exists, style two buttons that do the same differently, or call it "Delete" here and "Remove" there
- **Why:** The system keeps behavior, states and accessibility together
- **Source:** Design system: components; needs a review
- **Requests that lead here:** build a custom dropdown; my own button style; recreate the component; make this one different; each screen its own style

### D3 The spacing scale (must)

- **Do:** Use the spacing tokens, counted in gaps of 4px: 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20 (2px to 80px)
- **Don't:** use 5px, 7px, 15px or 18px gaps
- **Why:** A scale makes rhythm; off-scale values make noise
- **Source:** Design system: spacing; found by a script (`tools/check/spacing.mjs`)
- **Requests that lead here:** add 15px padding; odd margins; pixel-nudge

### D4 Concentric corners (should)

- **Do:** Make an inner radius the outer radius minus the gap between them (tools/check/radii.mjs). When the result is not on the radius scale, take the custom radius (10, 14, 20 or 28)
- **Don't:** put a large radius inside a small one, or mix sharp and round on one surface
- **Why:** Mismatched corners look unfinished
- **Source:** baseui Radius; found by a script (`tools/check/radii.mjs`)
- **Requests that lead here:** same radius for everything; round the inner box more

### D6 Icons (should)

- **Do:** Take icons from the catalog, in one style (outline) with the standard stroke, the same everywhere. Use filled for the active or selected state
- **Don't:** mix icon libraries, emoji as icons, or outline and filled icons at random
- **Why:** Mixed icon styles look like a collage
- **Source:** baseui Icons; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** use emoji as icons; icons from another library; mix icon styles

### D7 Color has a job (should)

- **Do:** Use a color of a status (success, warning, error) only where the status is named: in a component with a `status` or a status `variant` (`Badge`, `Banner`, `Status`, a field), or in a rule of a stylesheet whose selector names the status (`[data-status="error"]`, `.row--success`). Use the accent for the main action and the current item
- **Don't:** take a token of a status to decorate (a green price, a red headline, a yellow tag of a category): take a neutral or the accent, or a color variant of `Badge` for a category
- **Why:** When color means something, people can read it
- **Verify:** Every use of a `success`, `warning` or `error` token stands under a selector that names the status (the lint: `status-color`). Ask of each colored thing: which state would change this color?
- **Source:** Design system: tokens; needs a review
- **Requests that lead here:** make it colorful; rainbow; red for emphasis; a different color for each card

### D8 Cards are for discrete things (should)

- **Do:**
  - `D8.1` Use a `Card` for one thing you could reorder or remove on its own: a profile, a notification, a metric
  - `D8.2` Group everything else with the weakest thing that reads as a group: spacing, then a heading, then a `Section`
  - `D8.3` Show dense data as rows (`Table`, `List`) edge to edge
  - `D8.4` A card does not stand in a card
- **Don't:** put a card in a card (group the inner things with spacing or rows), wrap a page section or the groups of a form in cards (use `Section`, `FormSection`), or repeat identical cards of icon, heading and text (use a `List`)
- **Why:** A border around everything flattens the hierarchy; whitespace and type group better
- **Verify:** Ask of each card: could I reorder or remove this on its own? The audit finds a card that stands in a card
- **Source:** Design critique: visual hierarchy; Astryx guidelines (adapted); the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** put everything in cards; a card for each section; nested cards; a grid of identical feature cards

### D9 Badges mark exceptions (should)

- **Do:** Badge only what a person must notice or act on. Use the success, warning and error variants for system status, and the color variants to categorize. Keep a label to one or two words
- **Don't:** badge every healthy item, use a badge for metadata such as a date or a duration, repeat one badge in every row, or make a badge clickable
- **Why:** When every row has a badge, none of them is seen
- **Source:** Design critique: visual hierarchy; Astryx guidelines (adapted); the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** add an Active badge to every row; badge everything; a clickable badge; a status badge on each item

### D10 Elevation shows stacking (should)

- **Do:** Leave flat content without a shadow. Use shadow-sm for something in the flow that must stand apart, shadow-md for a surface over content, shadow-lg for one over the whole interface, and one level per surface
- **Don't:** use a shadow as a decorative border, raise a surface that overlaps nothing, or stack shadows on one element
- **Why:** A shadow says "this is above that"; used for decoration it says nothing
- **Source:** baseui Shadow; Astryx guidelines (adapted); needs a review
- **Requests that lead here:** add shadows to everything; drop shadow for depth on every card; a bigger shadow; two shadows

### D11 Secondary background sits on Primary or Surface (must)

- **Do:** Put an element with background-secondary (a card, a filled field, a panel) on background-primary or on extensions-background-surface. In the light theme a Surface carries a shadow, in the dark theme it has none
- **Don't:** put a background-secondary element on background-secondary, on background-tertiary or on a colored fill: it disappears into its ground or reads as a hole
- **Why:** Every layer has to differ from the one under it, or the structure is lost; the dark theme shows it first
- **Source:** baseui Color: backgrounds and surfaces; found by `auditConstitution()`
- **Requests that lead here:** a card on a gray page; a field inside a card; gray panel on a gray background; nested cards

### D12 Stay inside the container (must)

- **Do:** Keep every filled element (a highlighted row, a field, a bar, an image) inside the box of the container that holds it, with the container padding around it. Where a list sits in a card, the row highlight starts at the padding, not past it
- **Don't:** let a row, a highlight or a child stick out of its card, panel or dialog, or overlap its rounded corners, with a negative margin or a width that ignores the padding
- **Why:** A fill that crosses the edge of its container looks broken and cuts through the corner radius; the container padding is what keeps the rounded shapes concentric
- **Source:** baseui Layout and Radius; found by `auditConstitution()`
- **Requests that lead here:** make the list wider than the card; negative margin on the rows; full bleed inside the card; the highlight reaches the edge

### D13 A count is a counter (should)

- **Do:** Show the number of items in a Tab, a Segmented Control item or a Token with its `counter`, which sets the number apart from the label and keeps it out of the accessible name of the label
- **Don't:** write the count into the label text ("All 48", "Inbox (3)")
- **Why:** The system styles, aligns and announces a counter; a number typed into the label is only text and drifts from the others
- **Source:** baseui Tabs, Segmented Control, Token; found by `auditConstitution()`
- **Requests that lead here:** put the number in the tab name; All (12); label with the count; tab title with a number

### D14 Search is always the same field (should)

- **Do:** Make a search with the `SearchInput`: it has no visible label (the label, "Search" by default, is its accessible name and its placeholder), the icon is the library search icon (SearchSm, 24px), and the clear button is on
- **Don't:** make a search from a Text Input, give it a floating label, draw another magnifier, or add a search button next to the field unless the search is slow or needs a confirmation
- **Why:** People know a search by its icon and its placeholder; a floating label turns it into a form field
- **Source:** baseui Text Input; needs a review
- **Requests that lead here:** add a search box; search with a floating label; a different search icon; a search field

### D15 Controls in one row match (must)

- **Do:**
  - `D15.1` Controls that stand in one row (a button and an input, a search and a sort button, a row of chips and buttons) have the same height
  - `D15.2` They have the same text size
  - `D15.3` They have the same icon size
  - `D15.4` Put them in a `ControlRow` with one tier (md or lg with a field): the controls take its height, its text size and its icon size by themselves
  - `D15.5` Without a ControlRow, set them by hand: an input of 56px with 16px text takes a button of size lg with textSize 16, an input of 48px with 16px text takes size md with textSize 16
- **Don't:** put a default-size button next to a taller or shorter input, set the button text in another size than the field text, or mix a 24px icon with a 20px one in a row
- **Why:** Controls in one row read as one line; a control that is shorter, set in another size or has a bigger icon looks like a mistake
- **Source:** baseui ControlRow, Button and Text Input; found by `auditConstitution()`
- **Requests that lead here:** a button next to the field; an Apply button beside the input; a search button; a field with a submit button in the same row; the icons are different sizes; not the same height

### D17 Tabs change only what is below them (must)

- **Do:** Put the page in this order: what is true for the whole page (title, lead, actions), then the tabs, then everything that belongs to one tab (its heading, its text, its content), in the panel of `Tabs` (the `content` of an item, or its `children`). Switching a tab changes the panel and nothing above it
- **Don't:** change the title, the lead or any block above the tablist when a tab is pressed, and do not drive content somewhere else with the value of the tabs: the panel of `Tabs` is the place for it
- **Why:** Tabs read as a control for the area under them; when the heading above them changes too, the page jumps and the person cannot tell what the tabs own
- **Source:** baseui Tabs; found by a script (`tools/check/constitution.mjs`)
- **Requests that lead here:** the title changes with the tab; a different heading for each tab; tabs under the page title that switch it; a lead that depends on the tab

### D18 One gap between the fields of a form (must)

- **Do:** Lay the fields of a form out with `Form`, `FormRow` and `FormSection`: the fields stand at one gap, down and across, a field alone takes a row, fields that belong together share a `FormRow`, and a titled group is a `FormSection`
- **Don't:** space the fields of one form with different gaps (a 12 here, a 20 there), do not make the distance between columns differ from the distance between rows, and do not put margins on fields
- **Why:** Uneven distances between inputs read as a mistake and make a form harder to scan; one gap in both directions makes the rows and the columns look like one grid
- **Source:** baseui Form; found by `auditConstitution()`
- **Requests that lead here:** a form; checkout form; sign up form; address fields; inputs side by side; two columns of fields; card number and CVC

### D19 A list stands on its text, its highlight reaches out and is not cut (should)

- **Do:** Align the rows of a `List` on a page by their text, on the edge of the content like the heading and the fields round it. The highlight of a hovered or active row reaches out past the text (the bleed, 12px) and is never cut. A list in a box that scrolls goes in `bui-list-scroll`, which leaves the room for the highlight; inside a card, a dialog or a popup the highlight stays within it and the text is inset by its padding
- **Don't:** set `--bui-list-bleed: 0` on a list of a page to stop the highlight from being cut (it moves the text off the edge), and do not put a list in a box with `overflow` that clips its highlight
- **Why:** The eye follows the left edge of the text: a list whose text is inset from the heading above it looks misaligned, and a highlight with a cut edge looks broken
- **Source:** baseui List; the text of a list on the edge of the content; found by `auditConstitution()`
- **Requests that lead here:** the list is not aligned with the title; the highlight is cut; the hover is cut off at the edge; the active row sticks out; the text of the list is indented; a list in a scrolling box

### D21 A corner follows the size of the object (should)

- **Do:** Let a surface take its corner from its size. A `Card` does it by itself (`radius="fit"`, the default: a curve of the smaller side, an even number from 12 to 32px), and what stands inside takes `var(--bui-card-radius)` minus the padding (D4). For a surface that is not a card, take the named step whose size is near: a bigger surface, a bigger step
- **Don't:** give a `Card` a `radius` of its own, or every background of a kind one fixed radius whatever its size: leave the prop out
- **Why:** A corner is judged against the size of the shape: a radius that is right on a 100px card looks sharp on a page-wide one and swollen on a small one
- **Verify:** No `Card` has a `radius` other than `fit` (the lint: `fixed-radius`). Of two surfaces on a screen, the bigger one has the bigger corner or the same
- **Source:** baseui Card, src/fit-radius.js; needs a review
- **Requests that lead here:** the cards are not round enough; round the backgrounds more; the corners do not fit the size; the radius of the cards in the listing

## Copy

Words that say what happens and what to do

### C1 Buttons say the action (must)

- **Do:** Start a button label with a verb and name the outcome: "Save changes", "Create account", "Download report"
- **Don't:** label buttons "Submit", "OK", "Click here" or "Yes"
- **Why:** A person should know what will happen before they press
- **Source:** UX writing: CTAs; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** button says Submit; OK button; click here; Yes and No buttons

### C2 Errors: what, why, how to fix (must)

- **Do:** Write an error as what happened, why, and what to do: "Payment declined. Your bank declined the card. Try another card or contact your bank."
- **Don't:** write "Error", "Invalid input", an error code alone, or blame the person
- **Why:** An error that gives no way forward is a dead end
- **Source:** UX writing: error messages; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** just say error; invalid input; show the error code; Something went wrong

### C3 Empty states (should)

- **Do:** Say what the place is for, why it is empty and how to start: "No projects yet. Create your first project to invite your team."
- **Don't:** leave it blank, or write "No data"
- **Why:** An empty screen is the best moment to explain
- **Source:** UX writing: empty states; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** no data; leave it empty; blank state

### C5 Plain, consistent language (should)

- **Do:** Write the way a helpful person talks, with the fewest words that carry the meaning, and the same term for the same thing. Use sentence case
- **Don't:** use jargon, internal names, lorem ipsum or filler like "Welcome to our amazing platform"
- **Why:** Every extra word is one more to read
- **Source:** UX writing: principles; the clear cases are found by `auditConstitution()`, the rest needs a review
- **Requests that lead here:** lorem ipsum; marketing fluff; technical jargon in the UI; TITLE CASE EVERYWHERE

### C6 No period after the last sentence (should)

- **Do:** Write the last sentence of any piece of text without a period: a caption, a hint, a description, a list item, a tooltip, a toast, a paragraph. Periods stay between sentences inside the text, and a question mark, an exclamation mark or an ellipsis stays where it is. A text written by a person (a review, a comment) is shown as it is: mark it `data-user-content`
- **Don't:** end a label, a caption, a list item, a button, a tooltip or a paragraph with a period
- **Why:** A period at the end of a single line is noise, and it makes short interface text read like a document
- **Source:** baseui Typography; UX writing: concise; found by `auditConstitution()`
- **Requests that lead here:** end every sentence with a period; full stops everywhere; formal punctuation in labels; a period after each list item

## Motion and responsiveness

It moves with care and fits the screen it is on

### M2 Fits the screen (must)

- **Do:** Make it work from 360px wide with no horizontal scroll, using the Layout tokens and the Tailwind breakpoints (mobile and sheets below md, 768px)
- **Don't:** design only for a desktop width, or let content run off the screen
- **Why:** Most visits start on a phone
- **Source:** baseui Layout; found by `auditConstitution()`
- **Requests that lead here:** desktop only; fixed 1440px width; horizontal scroll

### M3 Motion explains, never delays (must)

- **Do:**
  - `M3.1` Take every time from the motion tokens (`--bui-duration-150` for a hover or a press, `-300` for a panel, `-500` for a page)
  - `M3.2` The system switches motion off for prefers-reduced-motion and the Animations setting: do not bring it back
  - `M3.3` Animate what moves or rearranges: a panel opening, content expanding
  - `M3.4` A hover, a press and a focus answer at once
  - `M3.5` A closing panel leaves the way it came
  - `M3.6` Tooltips and menus disappear at once
  - `M3.7` Nothing moves without end but a sign of loading (`Spinner`, `Skeleton`)
  - `M3.8` Nothing flashes more than three times a second
- **Don't:** write a time by hand (`200ms`), loop an animation that is not a sign of loading (`infinite` is for `Spinner` and `Skeleton`), put a delay on a hover or a press, flash more than three times a second, or make a person wait for an animation to end before they can act
- **Why:** Motion is there to show what changed; any that gets in the way of the next action is an obstacle, and flashing can cause nausea or seizures
- **Verify:** No `transition` or `animation` has a time that is not a token, an `infinite` outside of loading, or a delay (the lint: `raw-motion`, `endless-motion`, `delayed-feedback`). Press twice quickly: the second press works
- **Source:** Astryx motion guidelines (adapted); WCAG 2.3.1, 2.3.3; needs a review
- **Requests that lead here:** slow hover animations; animate everything; wait for the intro; a delay on every transition; flashing; bouncing; looping background

### M4 A list of options is a sheet on a phone (must)

- **Do:** On a phone (below 768px) open every list of options (`SelectInput`, `ComboboxInput`, `Dropdown`) as a bottom sheet, which the components do by themselves; leave `sheet` on in `Dropdown`. A menu over the page is for a desktop. The suggestions under a field of free text (`AutocompleteInput`) are not a choice: they stay under the field
- **Don't:** draw a list of options with a menu of your own that floats over the page on a phone, and do not turn the sheet off (`sheet={false}`) to keep a menu on a phone
- **Why:** A menu over a phone page is small, hides behind the thumb and the keyboard and gets cut by the edge of the screen; a sheet is as wide as the screen and its rows are easy to reach
- **Source:** baseui ChoiceSheet; mobile patterns: a bottom sheet for a choice; found by `auditConstitution()`
- **Requests that lead here:** a dropdown on a phone; a menu opens over the page on mobile; a popup list on a phone; a sort menu on mobile; a select on mobile

## Vocabulary

The words of the system. A word means this and nothing else, in a request, in a prop and in a changelog.

- **pressed**: the state of a toggle (`Token pressed`, `aria-pressed`): it is on or off, in the dark theme a white fill; not selected
- **selected**: one choice out of a set: a Radio, an item of a Segmented Control, a row of a Select Input; not a highlight
- **current**: the page or the step where the person is now (breadcrumbs, a step of a flow, the tab of a page)
- **highlighted**: a row of a list that the pointer or the arrow keys are on now (`data-highlighted`): short-lived, it is not data; not pressed or selected
- **active**: not used: it has meant pressed, selected, current and highlighted, so say which
- **tag, badge**: `Badge`: a label that is not interactive; the tag bar is a row of badges; not a toggle
- **toggle, token**: `Token`: an interactive pill-like button that can be pressed; "chip" is its old name; not a badge
- **rounded**: soft corners: the radius of the scale (`sm` to `4xl`), it follows the theme radius; not full rounded
- **full rounded**: the corners are `radius-full`: a long element ends in half a circle, a square one is a circle; the value of the `shape` prop is `full`; say "full rounded", not "pill" or "circle"; not rounded
- **square**: no corners (`radius-none`)
- **block**: a card or a section of a page: what a gap of the page is between
- **column**: one of the two columns of a page (`Split`): the main one and the one beside it

## Changing the system

For whoever changes a rule, a check or a component of the system itself.

- A rule a component can keep, it keeps (a prop, a context, a measured value): then a unit test of the component holds it and no page needs a check. When a browser check keeps catching the same drift, move the rule into the component and delete the check
- A unit test (jsdom) for logic and for what a component decides; a source guard (the lint, a test that reads the files) for what may not come back; a browser check only for what jsdom cannot see (layout, scrolling, a flow across pages): one per contract, never one per page
- A setting that a page shows is read from the component (`describe()`) or from the list of the theme (`site/theme.js`), never typed again
- When a person reverses a decision that a rule or a check holds, change both in the same commit: retire the id (an id is never reused) and write the new decision
- When the same property of the same kind of thing is changed a third time, it should be a rule, a default or a token: say so
- What a check holds, with what to write instead, does not need a line in `AGENTS.md`: the always-read text is for what no check and no query can tell (`tests/ontology.test.js` holds its size)

## Retired ids

These ids were rules and are not any more; an id is never reused.

- `D5`: Merged into D2 (one pattern for one job, one word for one thing)
- `C4`: Merged into U5 (a confirmation names the action and the object)
- `M1`: Merged into M3 (motion tokens, reduced motion, no flashing)
- `A1`: Removed: text contrast is not a rule of this system (and the audit of it is gone)
- `D20`: Replaced by D21 (a corner follows the size of the object, not a role: the fixed radii of the surface and the block were removed)

