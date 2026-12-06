# Changelog

## The font files have plain names (shared)

The three files of Geist in `fonts/` had a hash in their names (`geist-cyrillic-D_Kiv5N3.woff2`). They are `geist-cyrillic.woff2`, `geist-latin.woff2` and `geist-latin-ext.woff2`; `tokens.css` loads them by the new names. No file name of the repository has a hash any more.

## The files of `lib/` have plain names (shared)

The bundle of the icons in `lib/` had a hash in every file name (`line-HpXc8B8J.js`, `Check-C6Isogov.js`): eighteen files. They are `line.js`, `solid.js`, `Check.js` and so on; the two that shared a name are `Heart.js` (the outline) and `Heart-solid.js`, and the filled star is `Star01-solid.js`. Nothing builds these files again, so the names stay. The entries of the package are `./lib/line.js` and `./lib/solid.js` (`baseui-kit/icons/line` and `/icons/solid` are the same).

## Progress Bar: `color` is `status` (shared; this changes baseui)

After the color names were removed, the `color` of a Progress Bar held the same values as the `status` of other components: one idea under two names. The prop is `status`: `neutral` (plain progress in the brand color, the default; it was `brand`), `accent`, `success`, `warning`, `error`. `PROGRESS_COLORS` is `PROGRESS_STATUSES`, the attribute on the bar is `data-status`. `color` is not taken any more: the type check says so. The three pages of the projects that set it are moved.

## Progress Bar: the color names that were statuses are removed (shared; this changes baseui)

`ProgressBar color` was also `blue`, `blue-light`, `green`, `green-light`, `orange`, `pink` and `red`. Each was another name of a color the prop already had: `blue` was the accent, `green` success, `orange` a warning, `red` and `pink` an error, the two light ones their tints. A status color could be taken as decoration under a neutral name. The prop is `brand`, `accent`, `success`, `warning` or `error`, and a status color is for progress that has that status. No page of the repository used the removed names; one that is left is an error of the type check. The page of the component and its docs show the five.

## Card: the colored variants are removed (shared; this changes baseui)

`Card variant` was also `blue`, `green`, `orange`, `pink` and `red`, and those were the light tints of the accent, of success, of a warning and of an error: the system itself offered the color of a status as a decorative background, where no check could see it (rule D7). They are removed by a decision of the person. A card is `default`, `surface`, `transparent` or `muted`; what has a status says it with `Banner`, `Status` or a `Badge`. No page of the repository used them; a value that is left is an error of the type check.

## Four guards from a product a model built (shared)

A model built a whole product on the system; its own audit found nothing and a person found ten things. The ones a small change can prevent:

- **Progress Bar (a bug fix): it cannot collapse.** Beside a text in a row it had no width and was not drawn at all. It takes the room there is, and never less than 64px
- **A status color under another name is found.** `--x-nps-mid: var(--bui-extensions-background-warning)` hid the color of a warning behind a variable of the page, and the lint saw neither. A variable that takes the color of a status says the status in its name (`status-color`)
- **The name of a control has the words on it** (the audit, rule A6): a button that reads "Templates" and is named "Create from a template" is found. A control that opens a list shows its value and is left out
- **Two lines of defaults.** Charts: a bar is as long as its number says, a share is drawn against the whole width. Product screens: sample data is small and written by hand, no generator and no classifier for a prototype

## Fewer rules, shorter Don'ts, a lighter contract of a page (shared)

The constitution is version 1.4: 57 rules, were 63. No rule says the opposite of what it said: six that repeated a neighbour are merged into it and their ids are retired.

- **A11 → U16**: the error of a field is shown and described by the field (U16.2). **A13 → M2**: the narrowest width and the zoom (M2.2). **U2 → D2**: what can be pressed is a component of the system (D2.2). **H6 → H3**: proximity and rhythm. **D21 → D4**: a corner is concentric and follows the size of the object (D4.2). **D3 → D1**: the spacing scale is a token like the others (D1.2). The audit and the lint report the new ids
- **A thing is forbidden in one rule.** The clickable div is in A4 only (it was in A4, U7 and D2), the negative margin in H8 only (it was in H3, H6, H7 and H8)
- **A Don't says what its Do does not.** Fifteen Don'ts that repeated their Do in other words are a line each
- **The contract of a page is lighter** (`src/scenario.js`): the `budget` of a scenario is optional (when it is given it is held), and a page that shows data has `empty` and `error`; `loading` is for a page whose data is on its way
- **The instructions of one project are 2.3 KB, were 9.5**: the notes of its parts moved to its `CONSTITUTION.md` ("Notes by part"), read when that part is changed; its `AGENTS.md` keeps the map and names them

## The harness, smaller (shared)

What an agent reads at every request and what it has to keep in step, cut to what no check and no query can tell.

- **`AGENTS.md` is 8 KB, was 21.5.** A default is one line (`brief`), because each is held by a check that says what to write instead; its full text is `npm run find -- default <id>`. The protocol of a broken rule is one paragraph (the full one is in `CONSTITUTION.md`). The notes for whoever changes the system itself (where a check belongs, when a decision changes) are a section of `CONSTITUTION.md`, "Changing the system": a page is built without them. A test holds the size under 9 KB
- **The ladder of autonomy is gone.** `decisions.jsonl` keeps the lessons only (what the person chose otherwise, and why), and `npm run decide` prints them. The rungs `ask`, `propose`, `act`, the share of agreement and the record of every agreement are removed: they asked for a record at every choice and had moved nothing
- **One text of the rules.** `docs/foundations/constitution.md` was a second copy of `CONSTITUTION.md` (64 KB); it is a pointer
- **Four script aliases removed**: `verify:changed` (it is `verify`), `check:fixtures`, `check:constitution`, `check:spacing` (they are `npm run check <name>`)

## Where a weaker model stumbled: the bypasses closed, two decisions made by the system, a frame for a new project, one fact for one question (shared)

Read from the reasoning of a weaker model that built a product on the system.

**Bypasses of the checks, closed.**
- A color written by hand in a variable of a page (`--c1: #3b3f8f` outside of the theme of the project) is `raw-color`: the colors of a product are written once, in the stylesheet at its root. Thirteen such places in one project are known in its baseline
- The lists of words that say nothing (the label of a button, an error, an empty state, a confirmation) have Russian beside English: "ОК", "Отправить", "Нет данных", "Что-то пошло не так", "Вы уверены?" (`src/constitution/words.js`). Before, the audit saw nothing in a page written in Russian
- A button disabled until the form is right (`disabled={!valid}`, `disabled={issues.length > 0}`) is found in the source: `disabled-until-valid`, rule U11. The audit found it only on a rendered form with empty fields
- A project that redefines the type scale (`--bui-text-*`, `--bui-header-*`) is found: `own-scale`
- A baseline is not a way to pass. `node tools/check/lint.mjs --update-baseline` needs `--kind <id>` (the check that is new) and takes only that kind; `AUDIT_UPDATE_BASELINE=<rule id>` the same for the audit

**Two decisions the system now makes** (a model went back and forth on each).
- **The size of the text**: 16px, or `data-text-base="14"` on `<html>` for a tool with dense data; the whole scale steps down (the default "Text size"). One project had this scale as its own overrides and takes the setting now, with the same values
- **The colors of a chart**: `--bui-chart-1` to `--bui-chart-6`, in both themes; the first is the accent of the theme (the default "Charts"). They are categories: a status keeps its own color
- Badge: a stage that is neither good nor bad (draft, closed) is `secondary`, the one going on now `accent-light`

**A new project is started by the system**: `npm run new -- <id> --name … --about … --people … --job …` (`tools/lib/scaffold.mjs`). It asks for the map first and writes sixteen files: the pages that load the system, a router by the hash that opens a state of a page from the address (`#/?state=empty`), one page with the states of its data and two scenarios, a pure core with its test, an empty theme, the audit of every page in every state. `tests/helpers/pages.jsx` (`testPages`) is the test of the pages of any project.

**One fact for one question**: `npm run find -- component Card radius` answers with that prop alone; for a name the docs do not list it reads the signature of the component and says whether it is taken by name, passed on to the root element, or dropped. `Card` documents its `className` and `style`.

## Rules said one assertion at a time, three new rules, and the principles apart (shared)

**A rule that asks for several things says each alone.** Nine rules (U5, U8, U9, H3, H6, H7, D8, D15, M3) are lists of single assertions with ids of their own (`U5.2`, `M3.4`): a check, a finding and a reader can name the one that is broken, and `npm run find -- rule M3` shows which assertions a check holds and which a reader does. The `do` of such a rule is its assertions in order, so nothing that reads a rule had to change. Two assertions of U5 are now found by the audit: a confirmation titled "Are you sure?" and its buttons "OK" or "Yes".

**Three new rules**, each with its check:
- **A14 The focus is not covered** (must): the page keeps room for a bar pinned to the top or the bottom, so what gets the focus is scrolled out from under it. **This changes baseui:** the `Navbar` and the `BottomBar` now keep that room themselves (`scroll-padding` of the page). The audit finds a pinned bar of a page with no room kept
- **U17 A button shows that it works** (must): `loading` or `clickAction`, not `disabled` in silence. The lint: `busy-disabled`
- **U18 A field says what it takes** (should): `type="email"`, `type="tel"`, `autoComplete`, the input of its kind. The lint: `field-type`

Two rules that an audit of other systems named as missing are not added: text contrast and the size of a touch target were rules A1 and A3 and were removed by a decision of the person.

**The principles are apart from the rules** (`PRINCIPLES` in `src/constitution/rules.js`, the first section of `CONSTITUTION.md`, `npm run find -- principle P3`): the fewest steps to the result, one thing leads, color is scarce, the system draws it. A principle is an aim: nothing checks it, and it names the rules through which it is kept. "Everything else is neutral" left rule D7 for the principle P3, because nothing can test it.

The constitution is version 1.3: 63 rules. A reader alone holds three of them: A2, U6, D10. Known and not failing: three fields of `field-type` in the baselines of the lint, three pinned bars of A14 in the baseline of the audit.

## One narrowest width: 360px (shared)

Rule A13 asked for a width of 320px and rule M2 for 360px. The narrowest width of the system is 360px in both, and the check of the breadcrumbs measures at 360 instead of 320. The line height of a paragraph stays 1.4 (H4). These are the numbers of the system: A13 no longer names an outside standard as its source.

## Ten rules rewritten so that a check can hold them (shared)

The rules that a reader alone held are written as what can be tested, the aim stays in `why`, every Don't names what to use instead, and each has a new line, `verify`: what a check reads and the question a reader asks of the screen (printed in `CONSTITUTION.md` and by `npm run find -- rule <id>`). The ids are the same: no rule says the opposite of what it said.

- **D7 Color has a job**: a color of a status stands only where the status is named, in a component with a `status` or in a rule whose selector names it. The lint: `status-color`
- **M3 Motion**: every time is a motion token, `infinite` is for loading, a hover and a press have no delay. The lint: `raw-motion`, `endless-motion`, `delayed-feedback`. A time written by hand was let through before: this is a new decision
- **U2 Interactive things look interactive**: a class of a page with `cursor: pointer` has `:hover` and `:focus-visible`. The lint: `no-states`
- **U8 The right control**: the numbers are in the rule (a Select Input from 3 options, a Radio Group to 7, a Segmented Control to 5). The lint: `control-for-choice`, where the source spells the list
- **D21 A corner follows the size**: a `Card` has no `radius` of its own. The lint: `fixed-radius`
- **U3 No needless steps**: a scenario has a `budget`, the number of things a person types or presses; `scenarioProblems()` fails above it, so a step that is added raises the number in the open
- **A8 Not by color alone**: the audit finds an element marked with a status that has no text, no name and no text beside it
- **H1 One focal point**: the largest words of a screen are one thing or the items of one set; a figure may stand as large. The audit measures the first screen
- **H4 Line length**: the audit measures every paragraph of two lines or more (over 90 characters a line, or a line height under 1.4)
- **D8 Cards**: the audit finds a card in a card

A reader alone holds four rules of 60: A2, U5, U6, D10.

**What a new check finds on pages made before it is known, not a failure.** The audit has a baseline as the lint has (`audit-baseline.json` beside the script that sweeps the pages, `tools/lib/constitution-audit.mjs`): 26 places of H4 in two projects. The baselines of the lint took 17 findings of the new kinds (`status-color` 6, `raw-motion` 5, `no-states` 3, and one each of `endless-motion`, `control-for-choice`, `fixed-radius`). Both only shrink.

## Fewer rules held by a reader alone, and the decisions of the person kept (shared)

**Who holds a rule is read from the code.** `tools/lib/rule-holders.mjs` says for every rule whether the audit reports it, which findings of the lint name it, which script and whether the contract of a page does; `npm run find -- rule <id>` prints it and `/improve system` lists the rules held by a reader alone. By their labels 30 rules of 60 needed a review; six of them the lint already held (D1, D2, D14, H8, H9, C1) and the label did not say so.

**Nine rules are now found by the audit** in their clear cases (`check: 'partial'`): C1 a button named "OK" or "Submit", C2 an error that is "Something went wrong" or "Invalid input", C3 an empty state that is "No data", C5 a lorem ipsum, D6 an emoji for the icon of a button, D9 a badge that is pressed, A12 media that starts by itself, A13 a viewport that locks the zoom, U9 banners of one status stacked. The words are one list for the audit and the lint (`src/constitution/words.js`). **The lint finds `outline: none`** (A5, `no-outline`). A reader alone holds 14 rules now: A2, A8, U2, U3, U5, U6, U8, H1, H4, D7, D8, D10, D21, M3.

**This changes baseui:** the empty state of a `Table` with none of its own is "Nothing here yet", not "No data", which rule C3 names as wrong.

**The decisions of the person** are written to `decisions.jsonl` (`npm run decide -- add …`): what the agent recommended, what the person chose, whether it was the same, and why not. A class of decisions has a rung by the share of the last 20 in which the agent chose the same: `ask`, `propose` from 10 decisions and 80%, `act` from 20 and 95%; what cannot be taken back (`delivery`) is always asked. `npm run decide -- <class>` prints the lessons of a class, which the agent reads before it recommends. The log starts with the five decisions of the work that made it: `next-step` stands at 2 of 4, `level` at 0 of 1.

## Token Group: one line that scrolls (shared; this changes baseui)

The default "Hug and fill" asks that a row which does not fit on a phone scrolls sideways as a whole, in a `Bleed`, with every item hugging its content, and a Token Group could not do it: it always wrapped, so a page had to restyle its list and its tokens from outside. A Token Group has an optional `wrap` (default `true`, the old look); with `wrap={false}` the tokens stand in one line and each one is as wide as its text. In a `Bleed scroll` the group is one line by itself: this is a change of behavior there, and a group that wrapped in a Bleed that scrolls never scrolled. The group has `data-slot="token-group"`. The three rules that restyled it in a project are gone, and its lint baseline is three findings shorter.

`/improve system` has a new signal, `gaps`: the components of the system that are restyled from outside, in how many projects, and which properties are set on them. It is how this one was found.

## The states and the scenarios of a page (shared)

A page says, as data beside it, what it can look like and what a person does on it (`src/scenario.js`). A **state** is the page with other props (`states: { empty: { people: [] } }`), opened from outside the page: the frame of a template takes `&state=<id>`, and the page of a template on the site has a switch of states in its toolbar, so the page itself has none. `loading`, `empty` and `error` are the states of the data: a template marked `data: true` has all three (rule U4, which a test now holds for it). A **scenario** is a job from a state to a result that can be seen, as steps in the words on the page: `{ type, into }`, `{ click }`, `{ see }`, `{ gone }`. `play(steps)` runs it with the DOM alone (a test, a browser), and answers with the first step that did not work and why. `scenarioProblems()` says what is wrong with a declaration. New exports: `play`, `scenarioOf`, `scenarioProblems`, `stateProps`.

Two templates are the examples. Searchable Table takes `people`, `loading`, `error` and `onRetry`, and has the three states of the data and three scenarios; Contact Form takes `sent` and has two scenarios. `tests/scenarios.test.jsx` renders every state and plays every scenario; `npm run find -- template <id>` prints them; `/improve system` counts the templates that have them.

Found by the scenarios, and fixed: the button of Contact Form did not send the form (it was not `type="submit"`), the form was sent empty (the name, the email and the message are now checked by the fields), and a Searchable Table with no people had two primary buttons.

## Ask the system: `npm run find` (shared, a tool)

An agent asks what the system has for a task instead of reading every file: `npm run find -- "confirm before deleting an account"` answers with the components, the rules, the defaults, the templates and the flows of the projects that fit, and `npm run find -- component Switch` gives one component with its usage, the rules that touch it and its props (`rule`, `default`, `template`, `flow`, `term`; `--json` answers as `{ type, data }`, an unknown name as `{ error, code, suggestions }`). Nothing is typed again: the catalog (`tools/lib/catalog.mjs`) is built from `describe()`, `src/usage.js`, the rules, the vocabulary, the template registry and the `project.json` of every project, and a rule is tied to a component by what their texts already say. `tests/find.test.js` holds eighteen briefs from products the repository does not have, in the words of a person.

## Templates: the components a template is made of are real names (shared, a bug fix)

43 entries of `uses` in the template registry were names the system no longer has (`TextField`, `Select`, `Chip`, `ChipGroup`, `Modal`, `Collapsible`), so the shadcn item of a template did not bring those components along. They are `TextInput`, `SelectInput`, `Token`, `TokenGroup`, `Dialog` and `Accordion` now (two templates that named `Collapsible` and do not use an accordion lost it), and a test fails when a template names a component that does not exist.

## Token: a status keeps its color under the pointer (shared, a bug fix)

A `Token` with `status="success"` or `"error"` turned gray when the pointer was over it, because the plain hover of a filled token won over the status. The status color stays (the hover tint of that color when the theme has one).

## Table: an optional `inset` prop (shared)

`inset` gives the row under the pointer (or selected) rounded corners, and runs the dividers from the text of the first cell to the text of the last one instead of edge to edge. For a table in a card or a panel. The default is the old look.

## Number Input: the plus and minus work with no `onValueCommitted` (shared, a bug fix)

The buttons computed the next value inside the call of `onValueCommitted?.(…)`, so a page that gave no such handler got no change at all. The step is now taken first and then reported.

## Segmented Control: `size="lg"`, and the toggle look at `size="md"` (shared)

A Segmented Control can be `lg`: 48 px high, the height of a small Search Input, with the text of `md`. A button with `look="toggle"` and `size="md"` is 48 px high with the corners of a large control, to stand in the same row. Both are new optional values: the sizes `sm` and `md` and the toggle look at `size="sm"` are as before.

## Button: an optional `look="toggle"` (shared)

A button in a row with a Segmented Control can take its look: 36 px high, the corners of the small control, the regular weight of the text. The default is the old button.

## Drawer: it slides in when it is mounted already open (shared)

A `Drawer` that a page mounts with `open` from the start (`{show && <Drawer open />}`) opened with no motion, because its slide is a transition from the starting style. It is now closed for the first frame and opens on the next, so it slides in like a drawer that is opened later. A drawer that is opened and closed by its `open` prop is as before.

## Toast: centered for one line, at the top for several (shared)

The icon, the text and the buttons of a toast stand in the middle when the text is one line, and at the top (by the first line) when it wraps. The toast measures its text and sets `data-lines="single|multi"`.

## Table: an optional `framed` prop (shared)

`framed={false}` takes off the border, corners and fill of the wrap of a `Table`, for a table inside a card or a panel that has its own. The default is the old look.

## Audit D15: the page behind an open dialog is not in a row with its fields (shared)

A button inside an `aria-hidden` or `inert` part of the page (what is behind a modal dialog or a drawer) is skipped by the check that a button beside a field has the field's height and text size.

## Table: the header has no grey fill (shared)

The header cells of a `Table` are on the page background with a line under them instead of a `background-secondary` fill; a sticky header keeps a `background-primary` fill so the rows do not show through. It changes every table.

## The lines of a field with a floated label: one gap and the room under it (shared)

- The label and the text of a field stand 1px apart in every size (the lines of the two; -3px in a small field with a 16px text, where the lines are tall for the box), and the block sits 1px higher than the middle: the room under it is 1px more than the room above it. Measured from the edge of the box: sm 14: 5 above, 6 under; md 14: 9 and 10; sm 16: 3 and 4; md 16: 5 and 6. One formula for the four (`--fs-gap`, `--fs-top`, `--fs-float-top`, `--fs-float-pad`, `--fs-float-bottom` in `components.css`); Select Input and Combobox Input move their value by the same geometry. This replaces the 14px-only rule of the entry below

## A 14px text: the label and the text are one block in the middle of the box (shared)

- In a field with a 14px text (a small field, or `textSize={14}`) the floated label and the text stand close to each other, and the block of the two lines is centered in the box (the room above and under it is the same: 12 and 12 in a 56px box, 8 and 8 in a 48px one). The float variables follow the lines of the label and of the text (`--fll`, `--ftl`); a 16px text keeps its layout. Select Input and Combobox Input move their value by half the line of the label, so they match

## `labelPlacement`: inside, outside, inline, none (shared)

- **One prop, four places, in every field:** Text Input, Text Area Input, Select Input, Combobox Input, Autocomplete Input, Password Input and the fields that wrap them take `labelPlacement` `inside` (floats), `outside` (a title above), **`inline`** (new: the label is written in the line of the field, where a placeholder is, with no float, and goes when something is typed; it stays the name of the field for a screen reader, and the `placeholder` is not shown beside it) or `none` (a name for a screen reader only). `inlineLabel` in `FieldShell` does it for all of them
- **Segmented Control:** `labelPlacement` is `outside` (a title above), `inline` (the label in the row before the control) or `none` (the accessible name only; it was `inside`, which meant the same and was the default)
- **The Settings of the pages:** the Text Input has one choice of the four (the toggle label on or off is gone: `none` is the off), and the other fields list the same four; the placeholder rule of the constitution knows `inline`

## One name for one idea, callbacks with details, props in parts everywhere (breaking: `error` of the controls and `items` of the Segmented Control; shared)

- **`status` and `caption` instead of `error`** on Checkbox, Switch, Radio Group, Checkbox Group, Slider and Token Group: `status="error"` with a `caption` (one text, or `{ normal, error }`), as the fields have. The message of `validate` shows in the same place. OTP Input has no `error` prop: `status="error"` with `errorText`
- **`options` for a set to choose from:** the Segmented Control takes `options` (it was `items`). `items` stays for what is shown, not chosen (Tabs, Accordion, Breadcrumbs, Bottom Bar, a listing)
- **Every change callback is `(value, details)`:** `details` is `{ reason, event }`. The 30 callbacks that gave the value alone now give details too (the ones of Base UI pass theirs on; `useControllable` and `changeDetails` in `src/react.js` do it for the rest). A handler that takes one argument works as before
- **Props in parts for every component with 8 props or more:** `describe()` puts a prop in Look, Label, Control, State, Value or Other by its name when it does not say it (`src/doc.js`), so the Props tables and the Settings read the same way everywhere (45 components)
- **Types written out:** no prop is `any` in `types/index.d.ts` (`weekStartsOn`, `initialFocus`, `trigger`, `rowKey`, the shape of an option, `validate`), and Choice Sheet and the parts of a Table are described
- **Held by `tests/prop-names.test.js`:** a prop named `error`, a change callback without details, a type that is not written out, and the values of `size` out of the order of the scale are findings

## Numbers: one format, large steps, the committed value (shared)

- **`format` and `locale`** (the options of `Intl.NumberFormat`) on Number Input, Slider and Progress Bar, from one helper (`src/number-format.js`, `formatNumber`). A Number Input shows the formatted number out of focus and the plain one while it is edited; with a format a hidden input carries the number to the form
- **Number Input:** `largeStep` (Shift with an arrow, Page Up and Page Down; 10), `smallStep` (Alt; 0.1), Home and End go to `min` and `max`, the sum of a step is rounded (0.1 + 0.2 is 0.3), `onValueCommitted` (when the focus leaves with another number, or a button is pressed), `name`
- **Slider:** `largeStep`, the value written with the format (also `aria-valuetext`)
- **Progress Bar:** `min` and `max`, `value={null}` is indeterminate as no value is, `getAriaValueText`, `data-indeterminate` and `data-complete`

## Validation for every control, Form errors, and the Drawer finished (shared)

- **`validate`, `validationMode`, `validationDebounceTime`** now also on Checkbox, Switch, Radio Group, Checkbox Group, Slider and OTP Input (`useControlValidation`, the same rules as a field): the message shows in the place of the control's own `error`, at the submit of a `Form` (it waits for them, the first wrong one gets the focus) or as the mode says. Checkbox and Switch pass the checked state, a group its array or value, a Slider the number or the pair, an OTP Input the code
- **Caption by status** (`{ normal, error }`) for Radio Group, Checkbox Group and Slider, as in the fields; the Slider has `error` and `caption` now
- **Form props of the controls, documented in one place** (`CONTROL_FORM_DOC`): `name`, `form`, `id`, `inputRef`, and for Checkbox and Switch `uncheckedValue`; Radio Group has `readOnly` and `required`; the Slider has `onValueCommitted` (the final value, when the thumb or the key is let go)
- **`Form`:** `errors` (errors from outside, by the `name` of a field: the field shows its error until its value changes), `validationMode` (the default for the fields), `onFormSubmit(values, { event })` (the values by `name`, when all fields are right; the page is not reloaded) and `actionsRef` (`validate()` or `validate('name')`). `FormSection` is named by its heading (`aria-labelledby` on the fieldset)
- **Drawer finished:** `swipeToOpen` (a strip along the edge opens it by a swipe), a bottom drawer stays above the keyboard of a phone (`VirtualKeyboardProvider`), a drawer under another one steps back, and `DrawerProvider` with `DrawerIndent` make the page step back (scaled, rounded) while a drawer is open

## Combobox Input, Autocomplete Input and Drawer (breaking: the old Autocomplete Input is the Combobox Input; shared)

- **Combobox Input** (`ComboboxInput`): the field that was the Autocomplete Input. It is the Base UI Combobox: a choice from a list that you filter by typing, and the value is always one of the options (single or `multiple`, a sheet with a search on a phone). The file, the export, the story, the registry item and every use are renamed, no alias. The CSS classes (`bui-typeahead__*`) are internal and stay
- **Autocomplete Input** (`AutocompleteInput`): new, on the Base UI Autocomplete. A field of free text that suggests as you type: the value is the text, whatever is written, and the suggestions only help. `options` are texts or objects (`value` fills the field, `label` is drawn, `details`), `mode` (`list`, `both`, `inline`, `none`), `filter` (`null` for a search that the server does), `limit`, `autoHighlight`, `openOnInputClick`, `emptyText`, `searching` and `searchingText`. It has the shell of the fields: label, caption by status, `validate`, size. Its suggestions stay under the field on a phone (they are not a choice), so the M4 audit skips a list with `data-suggestions`, and the rule says so
- **Drawer** (`Drawer`): new, on the Base UI Drawer: a panel from an edge (`side`: bottom, top, left, right), swiped away with the finger or the pointer, resting at several heights with `snapPoints` (`snapPoint`, `defaultSnapPoint`, `onSnapPointChange`, `snapToSequentialPoints`), `modal` (also `trap-focus`) and `disablePointerDismissal`. It has the header, the content and the footer of the Dialog (`title`, `subtitle`, `header`, `primaryAction`, `secondaryAction`). The Dialog and the Alert Dialog stay for a decision that needs an answer
- The menu: Inputs has Autocomplete Input and Combobox Input; the Drawer is beside the Dialog. `tests/autocomplete.test.jsx` and `tests/drawer.test.jsx` hold them

## Validation in the fields, groups of props, Password Input (breaking: a password is its own field; shared)

- **`validate`, `validationMode`, `validationDebounceTime`** on every field (Text Input, Text Area Input, Number Input, Select Input, Autocomplete Input, Date Input, Password Input; Search and Message Input take them from the Text Input), in the words of Base UI's Field. `validate(value)` returns a message, a list of them, or nothing; it may be async. The field shows the message in its caption with the status `error` (`aria-invalid` too). `onSubmit` (default): at the submit of the form, then on every change; `onBlur`: when the focus leaves the field, then on every change; `onChange`: on every change, after `validationDebounceTime` ms. A `status` that the page sets wins. A Number Input gets the number, a Date Input the date. `use-field-validation.js` is the one place
- **`Form` validates its fields at the submit:** every field with a `validate` is checked, the first wrong one in the order of the page gets the focus, and `onSubmit` runs only when all are right (a form with no such field submits as before). `useFieldErrors` stays for what depends on several fields or comes from a server. The rules U16 and the forms default now say `validate` first
- **`caption` by status** moved from Text Input into the shell: every field takes `{ normal, error, warning, success }`
- **`onValueChange(value, details)`** on Text Input and Text Area Input, next to `onChange` (the others had it)
- **Password Input** (`PasswordInput`): a Text Input with the text hidden and a button that shows it, `autoComplete="current-password"` by default, `showLabel` and `hideLabel` for the button, `onVisibleChange`. `TextInput type="password"` no longer has the toggle (the lint says to use the Password Input); the templates and the settings of the example use it
- **Groups in `describe()`:** a prop can have a fourth item, its group (`Look`, `Label`, `Control`, `State`, `Value`, `Other`). The Props table shows them in parts, and the Settings of a page take the group of their prop (a setting of a story can set its own). `state` is the Settings name of what a field is now (normal, error, warning, success, disabled, loading)
- The docs test read every other prop of a component (the comma after a name was eaten by the match): it reads all now, and the props it found undocumented (`type` and `target` of a Button, `onClick` of a Token, `onBlur` of the select fields and others) are documented

## An outside label has the size of its field (shared)

- The title of an outside label (`.bui-field__title`) follows the text of its field: 16 in a medium field, 14 in a small one, as the title of a group of tokens of that size. It was always 16

## Text Input: the props in the order of the panel, an action and a caption by status (breaking: `clearable` is gone, the field variants are renamed; shared)

- **Variant:** the fields have `standard` (a background, the default) and `ghost` (none). They were `filled` and `standard`; the value is renamed for the whole family of fields (Text Input, Text Area Input, Select Input, Autocomplete Input, Search Input, Message Input, Date Input, Number Input), because they share one box. The internal classes follow (`bui-field__standard`, `bui-field__ghost`)
- **Action:** `action` is `'clear' | 'none' | 'info'` or an element (a custom one). `clear` is still the default; `clearable` is removed, `action="none"` switches the × off. New `info` is a button of information (`onAction`, `actionLabel`, "More information" by default)
- **Caption by status:** `caption` is a text, or an object by status, `{ normal, error, warning, success }`: the field shows the one of its status (`normal` where a status has none). There is no prop for each status. `pickCaption` in `FieldShell` is the one place that reads it, so the other fields can take it
- **The order** of `describe()` (the Props table) and of the Settings follows one line: variant, size, textSize, label, labelPlacement, placeholder, status, caption, disabled, loading, action, actionLabel, onAction, onClear, startIcon, prefix, suffix, then the value. `size` is listed `sm | md`
- **The Settings of the page** (`site/app.jsx`): `label` is on or off (a toggle with the label of the setting, not a switch), `label text` and `labelPlacement` are there only when it is on; `status` is one choice of normal, error, warning, success, disabled and loading; `caption` is one field that edits the text of the current status; `action` has `custom` with the choice of its icon; `prefix` and `suffix` are side by side. A setting can have a `title` apart from its name, an `if` with a list (`in`) and a text field with its label outside (`labelPlacement`)

## Checks that read the source: the contract of the components and a lint (shared)

- **Types against the contract.** The code that uses the system (a page of a project, a template, a story, the site) is now checked against `types/index.d.ts`: a prop that does not exist, a misspelled name (`lable`) or a written value outside the list of a prop (`variant="primery"`, `justify="space-between"`) is an error with the allowed values. The code of the system itself is checked as before. `types/index.d.ts` now also says what a component takes beside its described props (`className`, `style`, the attributes of its element, the props of the component it passes the rest to). 17 wrong calls it found are fixed (`justify="between"` in the templates, `Badge light`)
- **Lint of the sources** (`npm run lint`, `tools/lib/source-lint.mjs`, about a second, in the plan with the types): a color, a gap, a radius or a font size written by hand, a negative margin, a third weight, a native `<button>` or `<input>`, a placeholder beside a label, a field with no label and no placeholder, a button called "OK" or "Submit", a class that no stylesheet defines, `!important`, a component of the system restyled from a project. Each finding names the rule, the place and the replacement; `lint-ok <id>: <why>` keeps one that is right. What was there before is the `lint-baseline.json` of each scope (the projects, the templates): only new findings fail and the baseline only shrinks

## Names in prose have spaces, names in code do not (shared)

- In the descriptions (the docs, the comments, the rules, the usage notes, the tests' titles) the components are written with spaces: Select Input, Autocomplete Input, Text Area Input, Date Input, Text Input, Number Input, OTP Input, Search Input, Message Input. In the code (identifiers, imports, JSX tags, file names, the keys of a lookup) the names stay without spaces.

## The inputs: one family, one name (breaking: four components are renamed, no alias; shared)

- **Renamed** (the file, the export, the story, the page, the registry item and every use): `Selector` → **`SelectInput`**, `Typeahead` → **`AutocompleteInput`**, `Textarea` → **`TextAreaInput`**, `DatePicker` → **`DateInput`**. The CSS classes (`bui-selector__*`, `bui-typeahead__*`, `bui-datepicker__*`) are internal and stay.
- **The docs menu:** the group **Inputs** is the family of the text field: Autocomplete Input, Date Input, Message Input, Number Input, OTP Input, Search Input, Select Input, Text Area Input and Text Input. Calendar, Checkbox, Radio, Rating, Slider and Switch are in the general list of the components again. The date as a token (`DateInput appearance="token"`) has its own page, **Date Token**, as an example under Token.

## An Assets section, SearchInput and MessageInput (breaking: `TextInput type="search"` is a plain input again; shared)

- **A new docs section "Assets"** after Components: parts of a product that are more than a control, made of the components of the system. The Product Listing and the Product Card moved there (the code stays in `src/components`, the imports are the same).
- **`SearchInput`**: the search field out of the Text Input. No visible label (its `label`, "Search" by default, is the accessible name and the default placeholder), the search icon, a clear button; it takes the props and the ref of the Text Input. `TextInput type="search"` has no special mode now. The rule D14 says to use it.
- **`MessageInput`**: the field of a chat or a messenger, out of the Text Input and made of the Textarea: one row that grows to `maxRows` (6), a send button inside at its end (active while there is nothing to send, rule U11: it puts the focus in the field), Enter sends and Shift+Enter starts a new line (`sendOnEnter`), `onSend(text)`, it clears itself after a send unless it is controlled. The `Textarea` takes an `action` and a `startIcon` for it.
- The templates, the choice sheet, the docs site and the projects use them; the usage of both is in the docs.

## A placeholder only on request

- **A new agent default, "Placeholders"** (and the usage of the fields): with a label on, inside or outside, no placeholder is invented; one is added when the person asks for it (never an email example unless asked). A field with no visible label (a search) has its placeholder as its only hint. The rule D14 says the search has no visible label.
- The placeholders that were filled in the templates, the docs, the stories and the projects with a label on are gone (the emails too); the searches and the fields with no visible label keep theirs, and the pre-existing ones (the outside label of a selector) stay.

## The label and the placeholder are two things; `Textarea` is a component of its own (breaking: `floatingLabel`, `multiline`, `minRows`, `maxRows` of the Text Input are gone, no alias; shared)

- **The label** is `labelPlacement="inside" | "outside" | "none"` in TextInput, Selector, Typeahead and Textarea (`floatingLabel` is gone). **Inside:** it has the size of the text until the field is in focus or has a value, then it floats up and is one step smaller (text 16, label 14; text 14, label 12). **Outside:** a title above the box. **None:** no visible label; a string `label` is the accessible name (`aria-label`).
- **The placeholder** is a separate prop of every field, a hint of what to type. With an inside label it shows in gray under the floated label, in focus, until the first character; with an outside label or none it shows before the focus too. A Selector and a Typeahead no longer use their label as a placeholder (`placeholder ?? label` is gone); a `multiple` Typeahead has no inside label (its tokens stand there): use `labelPlacement="outside"` or a placeholder. `type="search"` has no visible label: its label (`Search` by default) is the accessible name and the default placeholder.
- **A Selector's label** is the same as the others': at rest it has the size of the text and the value line is empty, in focus or open it floats and the placeholder shows.
- **`Textarea`** (the name is shadcn's) is the field of several lines, out of the Text Input: `minRows` (3), `maxRows`, `resize` (`auto` grows with the text, `vertical` has a handle, `none` is fixed), and the props of the other fields (`variant`, `size`, `textSize`, `label`, `labelPlacement`, `placeholder`, `caption`, `status`, `loading`, `disabled`). A docs page, stories and a usage entry; the templates use it.
- **Placeholders are filled** in the templates, the docs site, the search fields and the other fields of the projects.

## A tool for the dead rules of the CSS of a project

- **`tools/improve/dead-css.mjs <project>`** opens the pages of a project (`crawl` in its `project.json`: the page, the routes, a `seed` for the state) at a desktop and at a phone, takes each rule of its stylesheets away for a moment and compares the computed values of the properties it sets: a rule that changes nothing anywhere is dead here (the value is already what it sets, or another rule wins). It lists those, with the file and the line, and apart the rules that never match (a state it does not reach, or a leftover). Rules with `:hover`, `:focus` or a pseudo-element, and rules that only set a transition or an animation, are left out. The `improve` skill uses it.

## One idea, one name: a check of the names of the props, and `ListItem current` (breaking: `active` is gone, no alias; shared)

- **`tools/lib/prop-names.mjs` and `tests/prop-names.test.js`** read every `describe()` and fail on: a name that is another name (`fontSize`, `isDisabled`, `pill`, `rounded`, `kind`...), a word the vocabulary retires (`active`, `chip`), `size`, `shape` and `textSize` with a value outside their set, and two names that share most of their values (what `text` beside `textSize` was). `tools/improve/signals.mjs system` prints the findings.
- **It found one: `ListItem active`.** The vocabulary says "active: not used", and the prop marks the row of the page where the person is, so it is **`current`** (`aria-current` was already there); the class is `bui-list__current`. The templates, the stories, the docs site and the projects that used it are changed.

## `textSize` for the fields, as the Button has it (breaking for one day: `text` is gone, no alias; shared)

- The prop of TextInput, NumberInput, Selector and Typeahead that sets the text apart from the height is **`textSize={14 | 16}`**, the name and the kind of value of the Button's `textSize` (it was `text="14" | "16"`, one word for one idea). The CSS, `data-text` and the label that is one step smaller than the text are as in the entry below.

## The text of the fields: one place, the label always one step smaller than the text (shared; the label of the fields changes)

- **`text` is `'14' | '16'`** (12 and 20 are gone) on every field of the text field family: **TextInput, NumberInput, Selector, Typeahead**. Their docs share one text (`FIELD_SIZE_DOC`, `FIELD_TEXT_DOC` in `FieldShell.jsx`) and each description says that it is part of the family.
- **The label follows the text, in every state.** It is one step smaller than the text (text 16, label 14; text 14, label 12) at rest, floating and in focus, in all four fields (it was the text size at rest and a step smaller only when floating, and my first `text` made the two disagree). The sizes are in one place of `components.css`: `--ft` (text) and `--fl` (label) with their line heights, set by the size of the field, the tier of a `ControlRow` (16, 14 in the sm row) or the field's own `text`, which wins. A field in a row no longer reads `--row-text`.

## TextInput `text` and ButtonGroup `columns`, from the first /improve of the system (optional props; the default is the old behavior; shared)

- **`TextInput text="12|14|16|20"`**: the text size apart from the height (a 48px field with 16px text), as a Button has its own `text`. A field with a `text` keeps it in a `ControlRow` too. Without it nothing changes.
- **`ButtonGroup columns={n}`** lays the buttons in a grid of n equal columns (each fills its cell; it holds on a phone and wins over `stackOnMobile`), **`fullFirst`** gives the first button a whole row (the main action over the rest), and a button left alone in the last row takes the whole row.
- A project lost 7 rules of its own CSS for them: the text of its header search (`text="16"`), the grid of the actions of an order (`columns={2} fullFirst`; the geometry of one, two and three buttons is the same on a desktop and on a phone), and two overrides of the text of the catalog search that the `ControlRow` already did.

## The self-improvement loop: /improve

- **A skill, `.claude/skills/improve`**, run on request (`/improve system`, `/improve <project>`): it gathers the signals, the connected data and context when there are some (else judgment and best practice), and answers with the problems and the possible solutions, each by priority (impact × confidence ÷ cost), for the person to choose. Nothing is changed before the choice, and nothing is stored: after a chosen change the same signal is run again and shown before and after.
- **The goals.** The system: universality, simplicity, scale, the most quality for the least resources, and the efficiency of every project. A project: the same locally, and the product side of each flow of its map (friction, missing states, trust, speed, new functionality).
- **`tools/improve/signals.mjs`**: the components and their props, the components no project uses, the rules, the length of the instructions, the weight, the checks and their seconds; for a project its flows (files, lines), the system components it uses against its own, the token share of its CSS, the steps of the scale where a relation could stand, what it overrides of the system and, with `--pages`, the share of the visible elements of its pages that the system draws.

## The ontology: what an agent reads first

- **`AGENTS.md` begins with four lenses** (`src/constitution/ontology.js`): judgment (the rules are a floor; a rule the agent wants to break is said with the reason and a proposed change of the rule, broken only with the person's yes, or, working alone, broken with a note), the system, the project and the flow, each with its question. Read down (system, project, flow), change up (the lowest level that does it); a choice that repeats goes up a level. For a new or architectural choice the agent proposes in one line where to look (other design systems, the competitors, the best practice of the job) and asks; it does not look for a gap or a color.
- **"Where things live"** is a section of its own: the lenses are how to think, the folders and the tiers are how the code is laid out; they mostly match and need not.
- **The map of a project** (`map` in `project.json`: what it is, who uses and pays, the business, whom to compare with, its flows with their files) is the top of its `AGENTS.md`; a project without a generator of its own gets an `AGENTS.md` of its map. A flow is a line of the map, not a folder.
- **The protocol** has the case of the agent that wants to break a rule; `ConstitutionBanner` shows an entry with `by: 'agent'` as broken by the agent. `CONSTITUTION.md` is read when a choice touches a rule, not before every task.
- `tests/ontology.test.js`: the lenses are first and at most 25 lines; every project has a map, first in its `AGENTS.md`, and the files of its flows exist.

## Icon sets: Lucide, Tabler, Phosphor, Hugeicons and Material Symbols besides the Base catalog (new; the default is as before)

- **A new theme setting `iconSet`** (`base`, `lucide`, `tabler`, `phosphor`, `hugeicons`, `material`; `data-icon-set` on `<html>`) and a prop `set` of `Icon`. The sets are built from the npm packages into `lib/icons/<id>.js` (`node tools/icons/build-sets.mjs`) and loaded the first time a set is used; until then the Base icon is drawn. The documentation site has the switch on the Icons page and in Theme Settings, the Theme page of the showcase has a row "Icons".
- **A setting a set does not have is off, not hidden:** the stroke weight is a stroke in Base, Lucide, Tabler and Hugeicons, the nearest style (thin, light, regular, bold) in Phosphor and nothing in Material; solid icons are in Base, Tabler, Phosphor and Material, not in Lucide and Hugeicons (the outline icon is drawn). The controls of the docs take a `disabled` (a boolean or a function of the arguments) and an `apply`.
- **Names are not mapped.** An icon is looked up by its name in the set; else the nearest name by its words is taken (`src/icon-match.js`: `AlertTriangle` = `triangle-alert`, `ShoppingCart01` = `shopping-cart`; numbers, sizes and styles are dropped); else, below the minimum score, the Base icon. `node tools/icons/switch.mjs <project> [set] --write` lists what a project uses, what it found and what it could not, and writes `project/<id>/icons.map.js` (a pinned choice; a line can be changed by hand), registered once with `registerIconMap`. A name that only a synonym finds (`Home01` → Phosphor `house`) stays the Base icon until it is pinned.
- **Weight of the package:** `lib/icons` is about 13 MB (Hugeicons 4.3, Phosphor 3.3, Material 3.3, Tabler 1.7, Lucide 0.5), loaded one set at a time. The registry of `baseui add` carries the Base catalog only.

## Group: the heading is farther from the content than the blocks under it are from each other (shared; changes the default of Group)

- **`Group` puts its heading 16px (`related`) from the content by default** (it was 8px, `tight`; `titleGap="tight"` still gives 8). The blocks under a heading are one collection and stand closer to each other than to the heading (the tiles at `item` 12, `tight` 8 or `hair` 4): the gaps get smaller with every level of nesting. The default `Spacing`, the usage of Group, the docs of `titleGap` and the Relation example say it. `Group` is used by no product yet, only by the example.

## Examples: closer tiles, a gap of 5 in the Grid, a bigger inside in the Spacing balance

- The Relation example of Stack has its tiles at `item` (12px), not `related` (16px): the tiles are the items of one collection. The gap control of the Grid story offers 5 (20px) too. In the Spacing balance the correct example has 12px inside and 24 between (it was 4 and 24).

## The margin has a token for every breakpoint

- `--bui-layout-margin-xs` (below sm), `-sm`, `-md`, `-lg`, `-xl` and `-2xl` hold the margin of each breakpoint (Tailwind's names, mobile first): 16, 16, 24, 24, 24, 24px, so nothing moves. `--bui-layout-margin` stays the one that pages, sheets and dialogs take: it follows the breakpoint of the screen (`tokens.css`), so a margin is changed by the value of a breakpoint, never in the places that use it. The Layout page of the docs lists them all.

## One margin token: --bui-layout-margin, 16px and 24px from md (breaking for the names; shared)

- **`--bui-layout-margin-mobile` (20px), `--bui-layout-margin-desktop` (24px) and `--bui-page-pad` (16px on a phone) are one token**, `--bui-layout-margin`: 16px, and 24px from md (768px), mobile first as the container padding of Tailwind. The pages, the navbar, `Bleed`, the sheets and the dialogs take it, so the margin of a phone is 16px everywhere (the sheets and dialogs of a phone were 20px). The old names are gone, with no alias.
- **The sizes of the frame of the documentation are not tokens of the system**: the header height, the widths of the sidebar and of the settings column, the maximum width of the content and the width of the mobile preview moved into `site/site.css` (`--site-*`). `--bui-layout-dialog-width` stays. The Layout page of the docs shows the margin (16 / 24) and the dialog width.

## Two new relations: hair (4px) and item (12px)

- **`--bui-rel-hair` (4px)** is a value next to its label or unit, the parts of one line (a rating, a count, a price and its unit); **`--bui-rel-item` (12px)** is the items of one collection (the rows of a list or a summary, the payment methods, the parts of a tile). Together with pair 0, tight 8, related 16, group 24 and section 40 there are seven relations; `Stack relation`, the docs of Spacing and the usage of Stack list them. Nothing changes for a page that does not use them.

## Rule U16: the errors of a form are the component's, never the browser's

- **`Form` is `novalidate`, always.** The bubble of the browser ("Fill out this field", drawn by the operating system in its own font and place) never appears; a form shows its errors with its fields (`useFieldErrors`: the status and the caption). A form that is not a `Form` must say `novalidate` itself.
- **New rule U16 (must, auto):** the audit reports a visible `form` that has fields and no `novalidate`; a fixture holds it (a form with the validation of the browser, and one with `novalidate`); the agent default `Forms`, the usage of Form and the docs of its props say it. The forms of the templates and of the projects that lacked it have it now.
- The checkout of a project used `required` fields and showed the bubble; it shows the errors of the fields now, and its browser check presses Pay with empty fields and asks for them.

## A second project, and what it showed about the project pipeline

- A second project was built in `project/<id>` from a saved copy of a public site (components, theme, a showcase, an example site, tests, two browser checks) with nothing changed in the tools: `npm run build` found it (the import maps of its pages, `project/index.json`, its own `.gitignore`), `npm run verify` took its tiers and checks from its `project.json`, the Projects page of the docs lists it.
- **Fixed on the way:** the plan treated `project/index.json` and the per-project `.gitignore` as baseui code (T3); they are text now (T0). A project check of the constitution audit passes when the scrolling row of a page sits in a box that scrolls (rule D12) and when no secondary background sits on a secondary one (D11): the project's own pages were fixed to it.

## Projects: products live in project/<id>, and baseui does not name one (breaking for paths)

- **The product folder that lived at the root is `project/<id>/`**: pages at `/project/<id>/` (the showcase) and `/project/<id>/example/`; the list of projects is `/project/`. A project describes itself in `project/<id>/project.json` (pages, checks, the kinds of file for the plan, fixtures); `project/README.md` says how a project is made and added.
- **Nothing outside `project/` names a project** (`tests/boundary.test.js` checks every file of the repository): the tools read the projects through `tools/lib/projects.mjs`. `npm run verify` takes the tiers, the checks and the unit tests of a project from its `project.json`; the constitution audit of a project's own pages is a check of the project (`project/<id>/tools/check/constitution.mjs`, on `tools/lib/constitution-audit.mjs`); the sizes and breadcrumbs checks sweep the `fixtures` of every project; `tools/build/projects.mjs` writes `project/index.json` and runs the `constitution` script of each project; the import maps and the compiled-file lists (`project/<id>/.gitignore`) are made per project.
- **Package:** the entry is `baseui-kit/project/<id>` (`exports` and `files` take any project); the old entry of the product (`baseui-kit/<id>`) is gone.
- **Docs:** a Projects page under Foundations (what a project is, the list, the rules between a project and the system); the hidden link to the showcase on the logo is gone.
- **The changelog is split:** the changes of a project are in `project/<id>/CHANGELOG.md`; the entries that stay here lost the project's name. Shared wording: a request about a project is met at the lowest level (the project, a new optional prop, a changed default), in `AGENTS.md`.

## Type tokens: sizes and weights, no composite styles (breaking)

- **A style is a weight, a size and the family, built where it is used:** `font: var(--bui-font-weight-semibold) var(--bui-text-sm) / var(--bui-text-sm--line-height) var(--bui-typography-font-family)`. The 19 composite tokens `--bui-typography-text-*` and `--bui-typography-header-*` are gone.
- **Text:** `text-xs` (12/16), `sm` (14/20), `base` (16/24), `xl` (20/28), `2xl` (24/32) and the weights `normal`, `medium`, `semibold`, `bold`: Tailwind's names (`text-sm font-semibold`).
- **Headers, the same way:** `--bui-header-xs` (20/24), `sm` (24/28), `base` (28/32), `lg` (32/36), `xl` (40/44), `2xl` (48/52), `3xl` (56/60); a header is always bold, in the headline family. The old names map as: header-20 to xs, 24 sm, 28 base, 32 lg, 40 xl, 48 2xl, 56 3xl; text-12 to xs, 14 sm, 16 base, 20 xl.
- **Tailwind preset:** `text-header-*` sizes and `font-heading` are in the theme; the utilities `type-*` and `paragraphs-*` are removed (use `text-sm font-semibold`, `text-header-lg font-bold font-heading`).
- **Where it is used:** every `font:` of the components, the templates, the docs, a project and the showcase was rewritten to the new form; the computed font (weight, size, line height, family) of every text on 50 pages of the docs, the example and the showcase was the same before and after. The Typography pages of the docs and of the showcase show the sizes and the weights; `tests/type-tokens.test.js` keeps the old names from coming back.

## Text tokens: no paragraph spacing; the Typography pages follow tokens.css

- **Removed `--bui-typography-paragraph-*` (11 tokens) and the Tailwind utilities `paragraphs-*`.** Nothing but the Typography page used them. What stays of the type tokens: the Tailwind sizes with their line heights (`text-xs`, `sm`, `base`, `xl`, `2xl`) and weights (`normal`, `medium`, `semibold`, `bold`), the two font families, the 7 header styles and the 10 text styles.
- **The Typography page of the docs** lost the paragraph spacing and has a new block, Sizes and weights, with the Tailwind names; its samples were drawn from a variable name that had not existed since the rename to `--bui-` (they showed the default font); they are set in the styles now.
- **The Typography page of a project showcase** reads the styles from `tokens.css` (it had its own list: Header 56 was missing, and the names of the text styles had capital letters that no variable has, so the samples were not set); the paragraph spacing is gone from it too.
- **The Accordion in a bordered row:** the border and the padding were on the root, and the item inside has its own island (a box in a box, and rules for `bui-collapsible` that no longer existed); the border is on the item now (`type-row`, `ov-type-row`). The checkout check looks for `bui-accordion__item`.

## Settings that follow the code

- **The controls of a page say what the component says.** `syncControls` (`site/controls-docs.js`) takes the options of a control from the type of its prop in `describe()` (so a renamed value cannot stay in a panel: `pill` was still in the options of the Badge) and adds a control for every choice (a literal type) and every switch (`boolean`) of the component that had none, except states (`open`, `checked`, `pressed`…); `argTypes[name] = false` leaves a prop out, `own: true` keeps a story's own options. The pages of Selector, Typeahead, Accordion, Dialog and others have the controls they lacked.
- **Stories that disagreed** are fixed: Badge (`pill`), Card, ClickableCard, SelectableCard (`surface` was missing), OtpInput (`none`), Stack (`baseline`, `around`), Toast (its own `none` and `custom`).
- **The theme has one list of values**: `SHAPE_OPTIONS`, `optionLabel` and `unionOf` in `site/theme.js` are used by the docs page, the Theme page of the showcase and the presets; a project's `START` is split into `SHOWN`, `FIXED` and `UNUSED`.
- **Tests that hold it:** `tests/controls.test.js` (options of a control = literals of the prop), `tests/theme-settings.test.js` (the shapes of the theme = the `shape` of Button, Badge, SegmentedControl, Switch and Avatar; every setting of the theme is documented; the presets use values that exist), `project/<id>/tests/theme-settings.test.mjs` (every setting of START has a row, a fixed value or is left out; the page does not type its own lists).

## Badge: smaller corners for sm and md

- The rounded corners of `Badge` are 2px smaller: `md` 8px (was 10), `sm` 6px (was 8). `lg`, `xl`, full rounded, counters and dots are as they were; the badge over a product picture keeps its concentric corner.

## One name for the full rounded corner: `shape="full"` (breaking)

- `shape` is `rounded | full` in `Badge` (was `rounded | pill`), `Button`, `SegmentedControl`, `Switch` (was `rounded | circle`) and `Avatar` (`full | rounded | square`, was `circle | rounded | square`; the default is still a circle), and on the Theme page and in `data-shape` on `<html>` (was `circle`). `full` is the token `radius-full`. No aliases: the old values `pill` and `circle` do nothing now, and a theme saved with `circle` falls back to rounded. Classes: `bui-badge--full`, `bui-shape-full`. `Skeleton variant="circle"` is a geometry and stays.
- The words in the docs and in the vocabulary: rounded and full rounded.

## Vocabulary and the ladder of a product request

- `src/constitution/vocabulary.js` is the source of the words of the system: pressed, selected, current, highlighted, tag and badge, toggle and token, rounded, full rounded, square, block, column. `active` is not used. It is written into `CONSTITUTION.md` and `AGENTS.md`.
- Corner shapes have two words: **rounded** (soft, the radius scale) and **full rounded** (`radius-full`: a pill for a long element, a circle for a square one). The props still differ (`pill` of Badge, `circle` of Avatar, Button, Segmented Control and the Theme page): they all mean full rounded, and one name is to come.
- `AGENTS.md`, scope of rules: a request about a product is met at the lowest level (the product; a new optional prop of baseui with the old default; a changed default only on request or for a bug); a change at the third level is said in the first line of the answer and marked shared in the changelog.

## The menu of a category is smaller

- The menu of a category in the row is `sm` (40px items) with 14px text. `Dropdown` takes `panelClassName`, a class for the list that opens (it is outside the root, so `className` does not reach it).

## Accordion replaces Collapsible

- `Collapsible` and `CollapsibleGroup` are one component now, `Accordion`, built on the Base UI Accordion: arrows, Home and End move between the headers, a closed section is hidden and found by the search of the page, one section open at a time or several (`multiple`). Same look (islands on the secondary background, 8px apart).
- `<Accordion items={[{ value, title, content, disabled }]} multiple value defaultValue onValueChange />` is a set (was `CollapsibleGroup`); `<Accordion title="…">…</Accordion>` with `open`, `defaultOpen` and `onOpenChange` is one section (was `Collapsible`).
- Classes: `bui-accordion`, `bui-accordion__item`, `__header`, `__trigger`, `__chevron`, `__panel`, `__inner` (were `bui-collapsible*`). The template `collapsible-table` is `accordion-table`. Tests for the sections, the heading levels and the single section.

## A surface token for dropdowns

- `extensions-background-surface-raised`: the surface of a dropdown, a menu, a select list and a popover, a little lighter than `extensions-background-surface` in the dark theme (`#232323`; a project `#12153a`), the same in the light one. `--bui-popover` points to it. Cards and the rest keep the surface.

## The showcase starts with its own settings; Tabs do not scroll the page

- With no cookie the showcase (and the example) start with the font TT Interphases Pro, the rounded shape, radius 12, enhanced animation, the blue cast 3 and the blue brand (`START` in `project/<id>/theme.js`, `setThemeStart` in `site/theme.js`); Reset returns to it. The one-time lift of the animation to enhanced is gone, it is the start now.
- `Tabs`: the selected tab comes into view inside its own row, sideways only; `scrollIntoView` scrolled the page as well (the showcase opened scrolled down by ~800px and a click on a tab jumped).

## The surface token of the dark theme is lighter (reverted)

- It was `#232323` / `#171a3d` for a while and was too bright: the surface is back to `#1b1b1b` (a project `#0b0d2b`).

## The blue of the system is #534ff6

- The accent blue (`background-accent`, `text-and-icon-accent`, `extensions-border-accent`) and the default brand color of the theme settings (`brandColor`) are `#534ff6` (were `#575df6`); the hover shades are recalculated from it (`#4743ec`, `#3e3ad6`; dark: `#6661f8`, `#6f6bfc`). a project's dark theme has the same accent (`#534ff6`) and a light blue for its text (`#8b87ff`).

## Status: the icon has the color of its status; the payment result page

- `Status`: the icon of `accent`, `success`, `warning` and `error` is in the color of the status (it was white on a colored circle), for every use of the component.
- The result page of a payment: the top is the checkout one (the back button and the logo over a line; a phone has the bar with back, as in the checkout); no small caption in capitals over the title in any state (`resultView` has no `overline`): the icon, the title and the text.

## ProductCard: the points are lines again

- The selling points of a snippet are lines with a check again (not badges): 12px text, a 16px check, one line each with an ellipsis; `points` is `string[]` again. The colored tag over the picture keeps its icon and its medium size.

## Badge: xl is back; the snippets have medium badges

- **Badge `xl` is back** (36px, a 16px icon 6px from the text, the corner 12px) and the **large badge is rounder less: 10px** (it was 12). The tag bar of the offer page is `xl` on a desktop and `lg` on a phone (with the icon of 16 and 14px).
- **The badges of the snippets are medium** (`md`, 22px, a 12px icon): the points (a check each) and the colored tag over the picture (8px from the top and the left, as before the last change).
- **The tag over the picture of a snippet** has the corner of 12px (concentric with the 20px corner of the picture, 8px in; the radius check caught 10).
- **Hot Offer has a flame** (the catalog of icons has none: a solid flame drawn for the example, in `badgeIcon` of `ui.jsx`).

## Badge: no xl, rounder corners; icons on the colored tags

- **Badge has no `xl`** (it was added a commit ago): the tags of the tag bar of an offer are the standard Badge, size `lg`, with their filled icons; the points of the snippets are checks again (`lg`, a check each).
- **The corners of a rounded badge are 2px stronger:** 8px for `sm`, 10 for `md`, 12 for `lg` (they were 6, 8, 8).
- **The colored tags have icons** (Hot Offer: a rising line, Sale: a percent, Save More: a tag, Bundle: a package, Seasonal: a calendar), in the tag bar of the offer page and in the snippets. The tag over the picture of a snippet (`ProductCard` `badge`, with the new `badgeIcon`) is `lg` instead of `sm`, 6px from the top and 8 from the left, so its middle is the middle of the heart at the right.

## Badge: rounded corners and size xl; the selling points are badges

- **Badge `shape`** (`'rounded'` by default, or `'pill'`): the corners of a text badge follow its size (6px for `sm`, 8 for `md` and `lg`, 12 for the new `xl`) instead of the full round of before; `pill` is the full round, and a counter and a dot are always round, as is the theme shape `circle`. **Breaking for the look of every text badge** (the ones that must stay pills need `shape="pill"`). **Size `xl`**: 36px high, a 20px icon, 14px text.
- **The selling points of an offer are Badges** on the offer page (size `xl`, with their filled icons; the colored tag of the offer leads the row) and in the snippets of products: `ProductCard` `points` are badges (size `lg`) and each point may be `{ label, icon }` (a check when there is no icon); a project snippets get the same three icons as the page. The own style of the tag (`og-usp__tag`) is gone, and the decision test now says that the colors of an offer tag are Badge variants.
- **The offer page:** the line under the title (Trustpilot, completed) is 2px lower; "In favorites" is the heart of the block of the purchase, in the corner of the price row (it stays on the row of the price on a phone).
- `tools/build/docs.mjs` finds the browser through the harness like the checks do.

Tier T3 (baseui, Badge and ProductCard): `npm run verify`.

## Rule M4: a list of options is a sheet on a phone, and Dropdown follows it

- **Why the sort of the catalog opened a menu on a phone.** "Below 768px the list is a bottom sheet" was built into `Selector` and `Typeahead` only (`ChoiceSheet`, `SHEET_QUERY`). `Dropdown`, the standalone menu that draws the same list, always opened over the page, and the example used it for the sort of the catalog and of the listings. Nothing said it was a rule (the line of M2 about "sheets below md" was a hint, not a check), and nothing looked at it.
- **`Dropdown` is a bottom sheet below 768px** now, with the same options, a single choice that closes it and a multiple one that waits for Apply, as the list of a `Selector` is; `sheet={false}` keeps the menu over the page on a phone. `SHEET_QUERY` lives in `ChoiceSheet.jsx` (still exported from `Selector.jsx`). The sorts of the catalog and of the listings in the example are sheets on a phone without a change of theirs.
- **M4** (must, checked by the audit): a menu over the page (`.bui-dropdown`) on a window narrower than 768px is a finding. `tools/check/sheets.mjs` (part of `npm run check`) opens the controls of the example that open a list, on a phone and on a desktop, and expects a sheet on the first and a menu on the second; `tools/check/fixtures.html` has the two cases; `tests/components.test.jsx` tests `Dropdown` on both. I checked that the old behaviour makes the check fail.

## Rule D19: a list stands on its text, its highlight reaches out and is not cut

- The catalog list of games had its text inset from the heading and the field above it, because the list of the page had its bleed taken away (`--bui-list-bleed: 0`) to keep the highlight of a hovered or active row from being cut by the scrolling box round it. The way it is meant: the text of the rows stands on the edge of the content, the highlight reaches 12px out past it, and is not cut.
- **`bui-list-scroll`**, a new class in `components.css`, is the box that scrolls round a `List`: it leaves the room for the highlight (a padding and the same negative margin), so both hold. The catalog of the example uses it, on a desktop (the page and the panel) and on a phone: the text of the rows is on the same line as the title and the field (measured: 104 and 104 px on a desktop, 16 and 16 on a phone), and the highlight reaches out 12px on each side and is not cut.
- **D19** (should, checked by the audit): the audit finds a row whose highlight is cut by an ancestor that clips sideways, and a list of a page (outside a card, a dialog or a popup) whose rows have no bleed. Fixtures in `tools/check/fixtures.html` hold both violations and both right ways; the 15 pages of the checks have none. The usage guidance of `List` says it.

## Usage guidance no longer ships with the components

- `describe()` used to attach the usage guidance of `src/usage.js` (Do and Don't lines, 19 KB minified) to every component, and because it runs when a module loads, a bundler could not drop it: an app that imported only `Button` carried all of it (35.7 KB of which 19.1 KB was guidance; 16.5 KB now). The guidance is read from `usageOf(component)` in `src/usage.js` instead, by the documentation site, the docs build and the tests; `__docgenInfo` keeps the description and the props.
- `tests/boundary.test.js` holds what must be true of baseui itself about its sublibraries; `project/<id>/tests` keeps only what is a project's, and `npm test` runs both on vitest. `tests/checks.test.js` keeps the rules, the scripts that find them and the agent defaults in step. `tools/check/fixtures.mjs` runs the audit on pages that break a rule on purpose (D12, D15, D18, M2).
- **A new kind of check, `partial`**: the audit finds the clear cases of A4 (a custom control the keyboard cannot reach, a positive tabindex), A10 (a dialog without a name), A11 (an invalid field with no message pointing to it), U7 (a link to `#` or `javascript:`) and U10 (something to press inside a tooltip); the rest of those rules still needs a review. Of the 20 musts that were review-only, 15 are left: they are a matter of judgment (copy, states, consistency), not of markup.

## .gitignore no longer grows on every build

- `tools/build/js.mjs` rewrote the generated block of `.gitignore` by finding its marker with the old script name (`tools/build-js.mjs`); after the tools were moved the marker did not match and every build appended another block (the file had grown to 11,000 lines, with a stale `project/<id>/theme.js` entry that would have dropped that source file from a copy of the repository). The marker is matched under both names and the file is one block again.

## Dialog: close buttons that work, a sheet that closes on a single choice

- **`data-dialog-close`**: a control inside a `Dialog` with this attribute (a Close, Done or Cancel button) closes its own dialog with no `onClick` to wire; a dialog in a dialog closes only itself (the click bubbles through the React tree of portals, so the handler checks which dialog the control belongs to). The reason is `close-press`. The mobile sheet of Selector and Typeahead had a "Close" and an "Apply" button with nothing behind them: they close now.
- **A single choice closes the sheet by itself** (Selector and Typeahead on a phone, alone or inside a dialog): the value is committed and only the sheet closes, the dialog around it stays. A multiple choice waits for Apply. The sheet of a single Typeahead now has a Close button and commits on selection like the Selector's (it had Apply only).
- Tests for both; the usage guidance of Dialog says it.

## Form: no gap setting, combinations with choices and buttons

- **`Form` has no `gap` prop any more**: the gap is 16px, always (the setting only made it possible to vary the one thing that must not vary).
- **A Form gives its controls the tier of its fields (56px)**, so a button beside a field (Apply next to a promo code) or the button that closes the form is as high as the inputs, as the D15 rule asks; before, a default button was 48px next to a 56px field.
- **`FormRow` has `align`**: `center` puts a switch or a checkbox beside a field on its middle line; the default is the top. `FormSection` may have no title (a plain group): in a form with sections everything is in a section, so the distances are one set. The Form page has a "Combinations" example: inputs, a selector, a checkbox, switches, a checkbox group, radios, a field with a button and a field with a switch, a text area and a submit button.

## FormRow outside a Form had no gap

- A `FormRow` (and `FormSection` fields) that stood without a `Form` around it read an undefined `--bui-form-gap` and had a gap of 0, as on the Form Row page of the documentation. The gap now falls back to 16px (`gap` 4, the default of `Form`), so a row looks the same alone and inside a form.

## Form, FormRow, FormSection and rule D18: one gap between fields

- **`Form`** owns the space of a form: one gap (`--bui-form-gap`, 16px by default, the `gap` prop) between rows **and** between columns, so the vertical and the horizontal distance between inputs cannot differ. **`FormRow`** puts fields side by side (equal columns by the number of fields, up to four, or a ratio such as `[2, 1]`) and becomes one column when the form is narrower than 360px (`stack="never"` keeps a card expiry and its code side by side). **`FormSection`** is a titled group; sections of a form stand at the group distance (24px), a heading 8px above its fields. The form is a container, so rows react to the width of the form, not of the screen.
- **Rule D18** (shared, must, auto): the fields of one form or section stand at one gap, down and across. The audit measures the real gaps between the `.bui-field`s of a form and reports `12, 24px` style differences; it runs in the browser checks, now also on the form templates.
- **The form templates use it** (contact, two-column, checkout and its wizard, sign in, settings): the checkout had gaps of 20, 16 and 12px in one form; every gap is 16px now. The templates' subtitle under a page title is 16px in the primary color (H2), the audit no longer reads the hidden inputs of switches and checkboxes as unlabeled fields (A6), and `FormSection` headings are h2 by default (A9).
- Agent default "Forms" and the usage guidance of Form say it.
- The spacing audit leaves the rows of a form alone (the gap is the same on purpose) and counts a sticky bar as a surface even when it is a transparent blur (the blurred header of a project example had tripped it).

## Dark theme: the neutral grays are darker

- **The neutral dark tokens of baseui are about 20% darker**: `background-primary` #171717 → #121212, `background-secondary` #2e2e2e → #252525, `background-tertiary` #373737 → #2c2c2c, `background-disabled` #454545 → #373737, `extensions-background-surface` #222222 → #1b1b1b, `border-primary` #383838 → #2d2d2d, `border-accent` #5a5a5a → #484848, `border-disabled` #404040 → #333333, the `overlay-light` fill, and every `-hover` of these (kept one step lighter than its base). Text, the accent and the colored fills (error, success, warning, light-accent…) and `always-dark` are unchanged. A project dark theme sets its own navy palette and is not affected.

## Tabs: the panel is a slot of the component (breaking)

- **`Tabs` is data-driven and owns its panel**, like `Dialog` owns its body: `<Tabs items={[{ value, label, icon, counter, badge, disabled, content }]} …>` renders the row and, under it, the panel of the selected tab. The content of a tab is the `content` of its item, or `children` (a node, or a function of the selected value) for tabs that have none. `Tab`, `TabList` and `TabPanel` are no longer exported, so the row and its panel cannot be pulled apart and a tab has one natural place for what it switches. The size, `showIcon`/`showCounter`/`showBadge`, `motion` and `label` are props of `Tabs`; `panelClassName` styles the panel; the first enabled tab is selected by default. With no content the component is only a row (navigation, a view switcher), and renders no `tabpanel`.
- **D17 stays as the guard for what is above the row** (`auditTabs`, run by `npm run check`): a component cannot stop a page from changing its heading, but the audit fails the page. The console warning for "no TabPanel" is gone with the old parts.
- Moved to the new API: the templates (product, dashboard, settings dialog, top nav, gallery, table), a project showcase and the game page, the docs of Tabs. A project showcase panel is one flat column (heading and lead, then the sections), the Team template groups its filters and table in the panel.

## Rule D17: tabs change only what is below them

- **The rule** (shared, must): the page goes in this order, what is true for the whole page, then the tabs, then everything that belongs to one tab inside its `TabPanel`. Switching a tab must not change the title, the lead or any block above the tablist.
- **Enforced two ways.** `auditTabs()` (`src/constitution/audit-tabs.js`, exported) presses every tab of every tablist, compares the text above the tablist before and after, and puts the page back; `tools/check/constitution.mjs` runs it on every page, so `npm run check` fails on a page that breaks D17. And `Tabs` warns in the console when it has a tablist and no `TabPanel`, which is how content gets driven from outside. Tests cover both.
- **A project showcase follows it.** The page is now: a project Showcase (title, general lead, the two buttons), the tabs, and under them the heading, the lead and the content of the selected tab, in a `TabPanel`. The tab pages use `h3` for their sections (h1, then h2 for the tab, then h3). The decorative tabs of the Theme preview got panels.

## ButtonGroup

- **`ButtonGroup`** (page "Button Group" under Button): the layout of the buttons of one decision belongs to the group, not to each button. Horizontal is a row that wraps; **vertical is a column in which every button fills the width** (done in CSS by the container, so links and wrapped buttons stretch too, and no button needs `width="100%"`). `stackOnMobile` turns a row into a column below 768px, `size` gives the buttons one tier (like `ControlRow`), `justify` places a row, `label` names the group for a screen reader (`role="group"`).
- The shared agent default "Button groups" and the usage guidance say it: use `ButtonGroup`, one primary button, the primary first in a vertical group.
- A project showcase (the Open the example / Back to the documentation pair) and the account form use it; both are a full-width column on a phone.

## Tokens: one naming style

- **All 126 Figma-style tokens are lowercase kebab-case**: `--baseui-Text-and-Icon-Primary` → `--baseui-text-and-icon-primary`, `--baseui-Typography-Text-16-Semi-Bold` → `--baseui-typography-text-16-semi-bold`, `--baseui-Extensions-Background-AlwaysLight` → `--baseui-extensions-background-always-light` (camelCase is split: `OnColor` → `on-color`). The spacing, radius, shadow, motion and layout tokens were already in this style. **Breaking, with no aliases:** every CSS, source, test, doc and the constitution text now use the new names (the Tailwind theme is generated from them and has the same utilities).
- **`tests/token-names.test.js`**: no capital letters in a `--baseui` name, and every `var(--baseui-…)` a source reads is defined (a renamed token cannot leave a silent hole). Checked against the previous build: the computed styles of 14 pages (the docs, a project showcase and example, a template) are identical; the one difference, the Color page missing 96 swatches, was a filter in the Foundations kit that matched `accent-…` and is fixed.

## Checks: fewer, quieter, and enforced

- **Audits fixed at the source.** Radius: the rows of the choice popup are 12px in its 20px popup, the template thumbnail follows its card (14px inset, 10px corner); the radius check is clean on 58 pages. Size balance: a heading may use the display steps of the type scale (28, 40, 48, 56), so the hero of the example is on the ladder. Spacing was already clean on the templates and on a project.
- **The icon-weight audit is removed** (`tools/audits/icon-audit.js`, `check/icons.mjs`): icons have the standard stroke 2 and are no longer matched to the text, so there was nothing left to check. `weight="auto"` of `Icon` stays.
- **Rules less crude.** U1 counts only buttons and links; D13 knows names such as "Season 2"; C6 skips a text marked `data-user-content` (a review, a comment); H5 skips subtitles, descriptions and hints (secondary by design).
- **`npm run check`** runs every browser check on a server it starts itself; `npm run verify` is the type check, the tests and the checks. Playwright is a dev dependency now.
- **Tests.** Stories are no longer snapshotted one by one: each must render, without duplicate ids and with a name on every button and link, and ten complex components keep a snapshot. Controls with a `mapping` are applied (one Navbar story had failed silently, recorded as an "ERROR" in the snapshot). The unhandled `fetch` of `tokens.css` that made `vitest` exit with 1 is answered from the disk.
- **Type check** reads the `.jsx` sources and ignores what tsc says about the built `.js`; the tests folders are skipped.
- **Generated files** stay in git (the registry is served from the repository, agents read the constitution there); `npm test` regenerates them first and `npm run check:generated` fails when the committed ones are stale.

## Tabs: no slide buttons and no fade below the lg breakpoint

- The slide buttons of a `TabList` (and the fade under them) are hidden on screens narrower than 1024px (below lg, the sm and md breakpoints and the phone), where the row is scrolled by touch or the wheel. From 1024px they are shown as before, for every size of the component. (The first version of this change hid them by component size; that is reverted.)

## Rule A3 (touch targets) removed

- A3 is gone from `src/constitution/rules.js` and the audit (the 44×44 px check on a phone); CONSTITUTION.md has 57 rules. The other ids keep their numbers, A3 is not reused. The options `touch` of `auditConstitution` no longer does anything.

## Refactor 6: a clean type check, fewer constitution findings

- **`npm run typecheck` passes** (0 problems). Seven errors were fixed in the sources in a way that survives the compile (`Dialog`, `Icon`, `Table`, `dropdown-parts`), with no change in behaviour.
- **Badge text meets A1 (4.5:1).** The colored badges `success`, `error`, `green`, `red`, `pink` and `blue-light` carried white text on light fills (2.0–3.3:1); they now use the always-dark text color like `warning` and `orange`. The look of these badges changes.
- **A project example:** the fine print is `og-caption` (a caption, so H5 holds), a review in a row is set in Primary (H5), the reviews have no final period (C6). The D13 audit no longer takes a name like "Season 2" for a count.
- **U1**: the footer social buttons of the example are secondary (one primary action per page); the audit counts only buttons and links, not badges.
- `check:constitution` goes from 20 findings to 7, all of them A3 (touch targets on a phone).

## Refactor 5: the old names are gone from CSS, slots and props

- **CSS classes and `data-slot` values follow the component names**: `bui-chip*` → `bui-token*`, `bui-chip-group*` → `bui-token-group*`, `bui-modal*` → `bui-dialog*`, `bui-select*` → `bui-selector*`, `bui-autocomplete*` → `bui-typeahead*` (its chips are `__token`), slots `chip*` → `token*`, `modal*` → `dialog*`, `textfield*` → `textinput*`, test ids `modal-*` → `dialog-*`, `select-trigger` → `selector-trigger`, the property `--modal-visual-viewport-*` → `--dialog-visual-viewport-*`. **Breaking** for product CSS that selects them (a project example is updated).
- **Props**: `mobileModalProps` → `mobileDialogProps` (Selector, Typeahead), `multipleDisplay="chips"` → `"tokens"` (Typeahead), `DIALOG_HEADER` (was `MODAL_HEADER`). The audits and the constitution check use the new slots.

## Refactor 3: one name per component, audits in their own folder

- **Components are named as their documentation pages.** `Select` → `Selector`, `Autocomplete` → `Typeahead`, `Chip` → `Token`, `ChipGroup` → `TokenGroup`, `TextField` → `TextInput`, `Modal` → `Dialog` (components, story files, exports, registry items `selector`, `typeahead`, `token`, `token-group`, `text-input`, `dialog`, usage guidance, docs, a project example). The aliases in `src/index.jsx` and in the stories kit are gone, and the `Checks` barrel too: `Checkbox`, `CheckboxGroup`, `Radio` and `RadioGroup` are exported from their own files. **Breaking** for code that imported the old names; CSS classes (`bui-chip`…) and `data-slot` values are unchanged.
- **`tests/naming.test.js`** keeps it so: a page title, its story file, the component file, the export (no `as` aliases) and the registry item must be the same word; a new component named differently fails the test. The list of the few deliberate exceptions is in the test.
- **Browser audits moved to `tools/audits/`** (`spacing-balance.js`, `size-balance.js`, `radius-check.js`, and `icon-weight.js` renamed `icon-audit.js` so it is not mixed up with the runtime `src/icon-weight.js`).
- **The stories snapshot no longer depends on test file order**: React's `useId` ids are renumbered by first appearance, so adding or renaming a story file does not touch the other snapshots.

## Refactor 2: one browser harness for the check scripts

- **`tools/lib/sweep.mjs`.** `check-icons`, `check-radii`, `check-sizes`, `check-constitution` and the spacing runner each carried their own copy of the Playwright loop (launch, open the page, wait, audit, group, report). They now share `launch`, `sweep` and `report`, and keep only what is specific to them: the in-page audit and the text of a finding. Output and exit codes are unchanged (same counts as before on the docs and a project example).

## Refactor 1: one public entry, clear icon names, a stable calendar test

- **Public entry (`src/index.jsx`).** It lacked `Autocomplete`, `ChipGroup`, `ChoiceSheet` and `Dropdown` (a consumer of the package could not import them) and took `TextField`, `Switch`, `Chip`, `Select` and `Modal` through a "compatibility" barrel, `src/base.jsx`, that the code itself used. The barrel is deleted: every file imports a component from its own file, the entry exports every component in alphabetical order, and the types (87 exports now) and the registry follow.
- **Two things called `Icon`.** The marks that components draw for their own state (check, cross, chevron, status) are `BuiltinIcon` in `src/builtin-icons.jsx` (was `Icon` in `src/icons.jsx`); `Icon` is only the catalog icon of `components/Icon.jsx`.
- **The stories snapshot test no longer depends on the date**: the clock of the test stands at 30 October 2026, because the calendar stories draw "today" and every snapshot of a date broke at midnight.

## BottomBar without labels is taller

- A `BottomBar` with `showLabels={false}` (the compact bar) is taller: the item is 44px (was 40px) and its icon pill 36px (was 32px); the floating compact bar's item is 48px (was 44px), so the whole floating bar is 80px (was 76px). With labels nothing changes. a project's `--og-bottom` (the room the pages leave under the bar) is 84px.

## Navbar: pinned to the top

- The `Navbar` is `position: sticky; top: 0` (as the bottom bar is sticky at the bottom): it stays in view while the screen scrolls, in every product, not only in the example. Rule H7 says so. Checked in a project mobile checkout: after scrolling 600px the bar is still at the top.

## ControlRow: controls in one row match (rule D15, extended)

- **Rule D15** is now "Controls in one row match": the same height, the same text size and the same icon size (it was only a button beside an input). The audit also compares the icon of a button with the icon of the field beside it.
- **New component `ControlRow`** (`size`: xsm / sm / md / lg, `gap`, `align`): a row that gives its controls one tier. A `Button` or an `IconButton` without a `size` takes the tier (32 / 40 / 48 / 56); a `TextField`, `Select` or `Autocomplete` without a `size` takes the field of that height (the 48px field for md, the 56px for lg); one icon size (16px in xsm, 20px otherwise) and one text size (12, 14, 16, 16) for all of them; a field takes the rest of the width. A size set on the control itself wins. The mechanism is `src/control-size.js` (a context), so any other component can read it.
- Used in a project example: the header (catalog button, search, favorites, cart, log in: all 48px, 16px text, 20px icons), the sort row of the catalog and the promo code row. The Button, TextField and FieldShell sizes have no default now and fall back to md as before outside a row. Tests (3 new), the registry and the types are updated.

## Button: optical compensation for a leading icon

- A button that hugs its content (no `width`) and starts with an icon has a smaller left padding: 4px less for `md` and `lg`, 3px for `sm`, 2px for `xsm` (the icon has air inside its box, so the content looked pushed to the right). The button gets `data-hug-icon`. Buttons with a set `width`, icon-only buttons and buttons without an icon are as before. The story snapshots, the registry and the types are updated.

## Button: the icon and the gap follow the text size

- A button with an icon and 16px text (the default of every size, `lg` included) takes a 20px icon 8px from the label; before, `lg` forced a 24px icon 12px away, which was too big and too far for 16px text. Now by the text: 12px text, a 16px icon 4px away; 14 and 16px text, 20px and 8px; 20px text, 24px and 12px. Icon-only buttons are not touched.

## The showcase text under a heading, and checks so it does not happen again

- **The bug:** on a project showcase a 14px secondary note sat 26px under a 24px heading, so it looked detached, quiet and too small. Now the text under a section heading is 16px in the primary color, 16px from its heading (a `ov-section__head` group), with 24px to the content; the quiet 14px text stays for the hints inside a setting row. The page header is regrouped (the eyebrow and the title together, the lead under them) and the rows of the weights are 12px apart.
- **Spacing check** (`tools/check-spacing.mjs`) now sweeps the three pages of the showcase by default too: it already knew this pattern (`drift`), it just never looked at these pages.
- **New `tools/check-constitution.mjs`** (also `npm run check:constitution`): runs the audit of the rules marked check: auto in a real browser on a project's pages, wide and narrow. On the old code it reported the secondary 104-character note (H5).
- **Rule H2 (Readable type)** and its audit got a new line: the text right under a heading of 24px or more is 16px or more and in the primary color; the audit reports a smaller text under a big heading. CONSTITUTION.md and AGENTS.md are regenerated.

## Glass for the dropdowns at the level of the theme

- The `glass` setting of the theme can be `'dropdowns'`: `<html data-glass="dropdowns">` makes the menus of every `Dropdown` (and so of every trigger that opens one) translucent and blurred, and nothing else. `true` and `false` work as before; the `glass` prop of a component still overrides the theme.
- A project asks for it (`glass: 'dropdowns'`), so the three per-component `glass` props of the example are gone and any new dropdown has the glass without asking. The bottom bar still asks for its glass itself.

## D16 (links in the color of the text): the checkout fixed, the audit sees links in cards

- The links of the legal text of the checkout ("Terms of Use", "Privacy Policy") were plain `<a>` with their own primary color inside a secondary paragraph. They are the `Link` component now (the color of the text around, underlined), and the stray `.og-fine a` style is gone.
- The audit (`auditConstitution`) skipped every link inside a card, so it never saw this. It now checks them too; only the hit area of a clickable card is left out. Audit of the checkout, the cart, the home, a game, an offer, the account, an info page and the catalog finds no D16 problem.

## Constitution: two weights (H9) and an agent default; the cart title is bold

- New rule **H9, Two weights: bold and regular**, and an agent default **Font weight**: when an agent sets a weight itself it takes bold (what leads: a title, a heading, a price, a name) or regular (the rest). Semi-bold comes from the components that carry it (buttons, tabs, labels, list titles), or from a direct request of the person. CONSTITUTION.md, AGENTS.md and CLAUDE.md are regenerated (61 rules).
- The title of the cart panel, "Shopping Cart", is bold.

## Product card: the picture grows on hover

- The picture of a `ProductCard` (every listing) grows 6% when the pointer is over the card; only where hover exists and not with reduced motion. The motion uses the 300ms duration token.

## Dropdowns and popovers: left edge by default, right edge when it does not fit

- The panel of a Dropdown or a Popover (`useAnchoredPosition`) is aligned with the left edge of its trigger by default. When it does not fit into the window that way it is aligned with the right edge of the trigger (and the other way round for `-end`). It is never centered or shifted by some pixels; only when neither alignment fits is it kept inside the window.

## Chip: `endIcon`; sorting as a chip with a chevron

- `Chip` (and the options of `ChipGroup`) got `endIcon`: any icon at the right end of the chip, in the text color. The registry and the types are rebuilt.
- A project listings: the "Sort by" select is replaced by a chip with the current method ("Popular", "Price, low to high", "Rating") and a chevron at its right end; it opens the list of methods. Same on the sellers table of WoW Gold (Price, Reliability).

## Favorites heart: no tooltip

- The heart of `ProductCard` and the `WishButton` of the example have no hover tooltip (`tooltip={false}`); the accessible name stays. The story snapshots are updated (the generated ids shift by the removed tooltips).

## Relative layout: a rule, and the game page follows its chips

- New rule **H8** (layout is relative, not fixed) and an entry **Relative layout** in the defaults for agents: blocks are placed by the gap of their container and sizes come from content or neighbours; blocks that move together are one container, so a change moves everything after it, and the neighbours of a change are checked for a hole or an overlap.
- The game page: the tabs, the chips, the sort and the listing are one group (16px apart), so the chips moved closer to the tabs and the content followed them.

## List: the details are centered

- The details of a List row (a value, an icon, a chevron) are centered in the row: an icon in the details sat on the baseline of the text, a few pixels above the center.

## Product Card and Product Listing

- New components. **ProductCard**: the card of a product in a listing (a 4:5 picture with a badge and a heart over it, the price in bold, a title of two lines, the rating and one line of meta); the heart is `favorite={{ active, onToggle }}` and plays a short move when it is tapped. **ProductListing**: the listing of the cards: they take the whole width of a row (the columns reflow), and the listing always shows whole rows, also while more products are loading (the cards that would start a new row wait). After the first `rows` it shows `more="button"` (Show more, the default), `more="infinite"` (an endless scroll) or `more="pagination"` (not used unless it is asked for). `hasMore`, `onLoadMore` and `loading` serve the products that come from a server; `useColumns` gives the number of columns of a grid.
- Rule **U13** (product listings) with a check in `tools/spacing-balance.js` (`rows`: a listing that shows a row with a gap at its end while more products are coming). Usage, stories, documentation, types and registry are there.
- A project example uses them everywhere: the home page (Popular products, endless products with a Show more), the game page, the search, the favorites and the similar offers; its own tile, heart and grid are gone. The game page has no pagination now.

## Tooltip: more rounded

- The tooltip bubble has the radius `xl` (12px) instead of `lg` (8px), and is a pill with the circle shape of the theme, as the chips and the buttons.

## Dropdown: the icon stands in the middle of its box

- The icon of a Dropdown row sat at the top of its 24px box when it was smaller (an icon of 20px), 2px above the center of the row. The box centers its icon now, as the icon of the List does.

## Dropdown: the details stand at the right edge in a menu of actions

- A Dropdown reserved a 24px column for the check mark at the end of every row, also in a menu of actions, so the extra text on the right (the value of a setting) stood 36px from the edge. The new `selectable` prop (true by default) turns the column off for a menu of actions: nothing else takes the place at the end of the row, and the details stand at the right edge. The menus of a project header use it.

## Tooltip: it keeps inside the window

- The tooltip bubble is drawn in `<body>` with fixed coordinates, like the Dropdown and the Popover: it takes the opposite side when its side has not enough room in the window (a tooltip above a button at the top edge opens below it), is kept inside the window along the other axis, and is no longer cut by a container with `overflow`. The positioning is `useAnchoredSide` in `src/floating.js`.

## Number Input: bigger buttons, balanced to the edge, the states of the Text Input

- The minus and plus are 36px buttons (32px in the small field) with 24px (20px) icons of the library instead of two 28px signs; the gap to the right edge of the field equals the gap above and below the buttons.
- The field takes the states of the Text Input: `disabled`, `loading` and `readOnly` switch the buttons and the arrow keys off too; `variant`, `status`, `caption`, `prefix`, `suffix`, `floatingLabel` and `ref` pass through.

## Navbar: the back icon stands on the margin of the content

- The padding of the Navbar is the padding of the page (`--bui-page-pad`), and the icon of the first and the last button of a bar stands on that margin: the 48px button reaches 12px past it. The back arrow now lines up with the text under it. Rule H7 says it.

## The bars of a screen span the whole width

- Step two of a project catalog rendered its Navbar inside the padded page, so it was a narrow strip with the edges eaten. It is now rendered outside it, as the header is.
- Rule H7 says that a top or bottom bar sits outside the padded page, the Navbar usage says so, and `tools/spacing-balance.js` finds a bar that does not span the width on a phone (`bar`).

## A big heading stays with its content

- The title of a page and the first block under it are one group, 16px apart (the example `Page`, the template kit `Page`); the other blocks are a section apart. The gap of a Section between its heading and its content is 16, and the head of a page is spaced by the ladder (8 / 12).
- `tools/spacing-balance.js`: the new `drift` finding: a heading (24px and up) whose content is farther than 60% of its font size (16 at least) falls off its content. It walks from the heading and its subtitle to the next block.

## Spacing by relation: rules, components, tool

- Rules: **H6** (two kinds of gap, what pulls close), **H7** (align by the content, let the container reach out) and **U12** (screens of a bottom bar, empty states); H3 now says to choose the step by how closely blocks belong together. The agent defaults have a **Spacing** entry with the numbers (inside an element 4 to 8, a heading to its content 8, related 16, groups 24, sections 40; a dense listing is 4 apart on a phone).
- `Stack` takes `relation` (`tight`, `related`, `group`, `section`: 8 / 16 / 24 / 40px) instead of a number. New `Group` (a heading with its content, tight) and `Bleed` (a row, a scroller or a listing that runs to the screen edges and keeps the page padding inside; `outset` for a card background that reaches out). Tokens `--bui-rel-*` and `--bui-page-pad`.
- `tools/spacing-balance.js` finds two more things: `pull` (a block pulled by a negative margin, only a Bleed may reach out) and `phone` (a gap over 40 between sections on a phone). The lead check does not take an icon plate for a heavy block.
- A project example: the tags, the games and the listings are `Bleed`; the hacks with a negative margin (`og-section--pull`, the orders line) are gone and the blocks are grouped; the gap of the page on a phone is the section gap (40, it was 48); a split and a footer on a phone are spaced by the ladder. The icon of a Status is a step farther from its title.

## Glass: no dark smear under the floating bars

- The pieces of a floating bar on glass have only the lit edge, without the drop shadow, and the blur under the bar is no longer tinted with the page color: nothing dark shows through the glass under the icons.

## Bottom Bar: the active item on glass

- With the glass on, the active pill of the bottom bar is a tint of the text color (8%, with a very faint edge) instead of a gray that melts into the glass: it reads on any backdrop, in the light and the dark theme, and is not a bright fill.

## Icons: the standard stroke everywhere, no weight check

- The outline `Icon` has the standard stroke (2) by default, in the bottom bar and everywhere. `weight="auto"` (the stroke follows the text) is opt-in only.
- Rule D6 no longer asks for `weight="auto"` and is a review rule; the icon weight audit (`tools/check-icons.mjs`) is not part of the rules any more.

## Links: the color of the text, underlined

- Link is in the color of the text around it (`color: inherit`) and underlined by default (`underline="always"`; `hover` and `none` stay for navigation). New rule D16 (must): a link in text has the text color and an underline; `auditConstitution()` finds a link inside a paragraph, a list or a cell without the underline or in another color (a link that is a whole list item is navigation and is skipped). 54 rules now (35 must, 19 should).
- A project sign-in sheet: the title is the standard title of the sheet, the three service logos are monochrome (the color of the text: black in the light theme, white in the dark one), the terms line is on the left with underlined links in the color of the text.

## Sheet spacing, and no disabled button for empty fields

- Dialog title is one step larger in the scale (Header 24). In a bottom sheet there is more room under the last control for the home indicator of a phone: 32px plus the safe area.
- Fixed after a look on a phone: the room under the last control of a sheet is 16px plus the larger of 8px and the safe area (it was too much). A field with `status="error"` keeps a red ring while it has focus, so a form that moves focus to the first wrong field does not lose the error; a project forms clear the error on the first typed character.
- New rule U11 (must): do not disable a button because fields are empty or wrong. The button stays active, a press shows the errors next to the fields and moves focus to the first one. `auditConstitution()` finds a disabled primary button in a form, dialog, card or section that holds an empty field. 53 rules now (34 must, 19 should). A project login and the gold purchase follow it.

## Button: size and text size apart; a button beside an input

- Button has `textSize` besides `size`: the size sets the height and the padding (32 / 40 / 48 / 56), the text size is its own choice inside it: xsm 12, sm 14 or 12, md 16 or 14, lg 16 or 20. Another value falls back to the default of the size (xsm 12, sm 14, md 16, lg 16, so the old xsm and sm buttons are now one step smaller in text). New token `Typography-Text-12-Semi-Bold`; a Text Sizes example on the Button page.
- New rule D15 (must): a button in one row with an input has the height and the text size of the input: an input of 56px with 16px text takes size lg and textSize 16, an input of 48px with 14px text takes size md and textSize 14. `auditConstitution()` measures it in a browser. 52 rules now (33 must, 19 should).
- A project example: a square logo, the search says Search, the Log in button has no icon, 4px between the header elements, no line under the header.

## One example, hidden

- The messenger and Probe examples are removed, and so is the link to the messenger in Theme Settings. A project example stays as a page that has no entry in the site, the README or the menus: it opens only from its direct link, `/examples/project/<id>/`. The templates are not affected.

## Stay inside the container, a count is a counter

- New rule D12 (must): a filled element (a highlighted row, a field, a bar) stays inside the box of its container; the audit measures it. The row highlight of a List bleeds 12px past the text on a page so that the text lines up; inside a Card, a dialog or a collapsible it now stays within the padding (`--bui-list-bleed`). Found in the file explorer template.
- New rule D13 (should): the count of a Tab, a Segmented Control item or a Token is its `counter`, never part of the label ("All 48"). The audit finds it; the Constitution page filter uses counters now.
- 50 rules now (32 must, 18 should).

## Secondary backgrounds sit on Primary or Surface

- New rule D11 (must): an element with Background-Secondary (a card, a filled field, an avatar, a progress track) sits on Background-Primary or Extensions-Background-Surface, never on Secondary, Tertiary or a colored fill. `auditConstitution()` checks it in a browser. 48 rules now (31 must, 17 should).
- Card has a `surface` variant: the Surface color, with a shadow in the light theme and none in the dark one. It is the card for content that holds Secondary elements. All templates use it; the template side navigation is a Surface too.
- Fixed where the audit found it: an avatar in an active list row, in a chip or in a selected table row, the skeleton card example, the size-balance tool panel.

## Templates

- New Templates tab in the menu (before Foundations): a gallery with category filters and a page per template, 47 templates in 10 categories (Dashboard, Table, Form, Settings, Login, Tools, Content, AI Chat, Gallery, Shell), after the set of Astryx. A template is a real page built from the components, shown in a frame so its media queries follow the frame width (desktop and mobile switch of the site), with the list of components it uses and a shadcn registry item (`template-<id>`). The menu has two tabs without headings: Templates and Theme Settings.

## No period after the last sentence

- New rule C6 (should): the last sentence of any text has no period (a caption, a hint, a description, a list item, a tooltip, a toast, a paragraph); the periods between sentences stay, and so do `?`, `!` and an ellipsis. 47 rules now (30 must, 17 should). `auditConstitution()` finds it in a rendered page (a line of text that ends with a period, outside code and marked examples). Typography page: a Final Period block; agent default added.
- Applied everywhere in the system: about 700 texts lost their final period: the descriptions and the prop docs of every component, the Usage and the rule texts, the story descriptions, the leads of the pages (the site no longer adds one), the Foundations pages, and the copy of both examples. The audit over all 67 pages and the two examples is clean for C6, and a test keeps the rules, the usage and the component docs clean.

## Primary text for the main text

- New rule H5 (must): the main text, what a person has to read, is set in `Text-and-Icon-Primary`; `Secondary` is for supporting text only (a caption, a hint, metadata, a timestamp, the helper line under a title); `Disabled` is for disabled controls. 46 rules now (30 must, 16 should). `auditConstitution()` finds it: 70 characters or more of text at 14px or larger in the Secondary color, outside captions and details.
- Typography page: a Text Color block with a do and a don't, and the agent default (when unsure, Primary).
- Fixed where main text was Secondary: the documentation prose and paragraphs, the Usage lists and the props descriptions, the rule explanations, the collapsible content, the Probe question description, the phone frame, the font sample in Theme Settings. The audit over all 67 pages of the site and both examples is clean for H5.

## Usage guidance and eight more rules

- Component pages have a **Usage** block (Do and Don't) for 50 components, from `src/usage.js`, attached by `describe()` and written to `docs/components/<name>.md`. It is the guidance an agent reads before it builds: one primary button per view, Cards for discrete things, Badges for exceptions, Select vs Radio vs SegmentedControl, Skeleton vs Spinner, Toast vs Banner and so on. Shaped by the usage guidelines of Astryx and reworded for baseui's components and props; what depends on Astryx-only parts (StyleX, `xstyle`, `disabledMessage`, Drawer, Stepper) is left out.
- Eight new constitution rules from the same source: D8 cards are for discrete things, D9 badges mark exceptions, D10 elevation shows stacking, U7 links navigate and buttons act, U8 the right control for the choice, U9 feedback in the right place, U10 tooltips are hints, M3 motion explains and never delays. 45 rules now (29 must, 16 should).

## Radius page and custom radii

- The Foundations page Shape is now **Radius** (`#/foundations/radius`); the Shape setting of the theme keeps its name. The page has Radius Scale, Custom Radius, Concentric Radius and For Agents.
- The sizes without a Tailwind name moved to a Custom group and are named `radius-custom-10 · 14 · 20 · 28` (they were `radius-10 · 14 · 20 · 28`); they follow the radius scale factor like the rest, and `tailwind.css` maps them (`rounded-custom-10`).
- Agents: by default only the named scale is used when generating. A custom radius is used in two cases: the person asks, or rule D4 (concentric corners) needs it, for the background around an entity (the entity's radius plus the padding; an inner one is the outer minus the padding) when that is not on the named scale. The text is `AGENT_DEFAULTS` in `src/constitution/rules.js`, printed in `CONSTITUTION.md`, `AGENTS.md` and on the Radius page; D4 now says it too.

## Tailwind defaults

Breaking renames, as with spacing; product CSS maps old to new:

- Radius: `radius-4 · 6 · 8 · 12 · 16 · 24 · 32` are `radius-sm · md · lg · xl · 2xl · 3xl · 4xl` (Tailwind's names and sizes). `radius-10 · 14 · 20 · 28` have no Tailwind name and keep their number; `none` and `full` stay.
- Shadow: `shadow-low · med · high` are `shadow-sm · md · lg`.
- Z-index: `z-index-100 … 500` are `z-index-10 … 50` (Tailwind's z-10 … z-50).
- Motion: `duration-fast · medium · slow` are `duration-150 · 300 · 500`; the easings are Tailwind's curves: `ease-in`, `ease-out` (was `standard`), `ease-in-out` (was `emphasized`).
- Breakpoints: `layout-breakpoint-mobile / sheet` are gone; `breakpoint-sm · md · lg · xl · 2xl` are Tailwind's 640 · 768 · 1024 · 1280 · 1536. Mobile is now below md (767px, was 859px) and the sheets of the Dialog, Selector, Typeahead and Date Picker are below xl (1279px, was 1200px).
- Type: new `text-xs · sm · base · xl · 2xl` (with `--line-height`) and `font-weight-normal · medium · semibold · bold` are Tailwind's; the 16px text now has a line height of 24px (was 22px) and the 20px text 28px (was 26px). The Header styles and the 28, 32, 40px sizes have no Tailwind step and stay.
- `tailwind.css` maps all of them, so `rounded-xl`, `shadow-md`, `ease-out`, `text-sm`, `font-semibold`, `duration-150` follow the tokens; `tests/tailwind-conformance.test.js` checks the tokens against Tailwind's own defaults.

## Negative spacing and the rest of the spacing

- `--baseui-spacing-negative` (`-1`): multiply any spacing token by it for a negative value, `calc(var(--baseui-spacing-4) * var(--baseui-spacing-negative))` is -16px. `spacing-0` is now `0px` so that this also works for it. New `--baseui-spacing-1-5` (6px).
- The paddings, margins and gaps in `components.css` and `site.css` that were written in pixels use the tokens (71 values; negative ones through `spacing-negative`). Left in pixels on purpose: the Badge paddings of 9, 7, 5 and 3px and the floating-label offset of the Text Input, which are fitted to the heights and the 1px strokes of those components.
- The spacing balance tool reports gaps next to pixels (`16px (4 gaps)`).

## Spacing in gaps

- The spacing unit is **1 gap = 4px** and a token is named by its number of gaps: `--baseui-spacing-1` is 4px, `-2` 8px, `-3` 12px, `-4` 16px, `-5` 20px, `-6` 24px, `-8` 32px, `-10` 40px, `-12` 48px, `-16` 64px, `-20` 80px (it was named by pixels, so `spacing-16` is now `spacing-4`). New: `--baseui-spacing-0-5`, half a gap, 2px (a dot is not allowed in a custom property name, so 0.5 is written `0-5`). This is also the Tailwind scale: `p-4` is `spacing-4`, `p-0.5` is `spacing-0-5`.
- `gap` of Stack, HStack, VStack and Grid, `padding` of Section and of the Cards, count in gaps too (`gap={4}` is 16px); the defaults are the same as before.
- Migration for product CSS: pixels / 4 (`var(--baseui-spacing-12)` becomes `var(--baseui-spacing-3)`).

## Constitution

- A design constitution: 37 rules (26 must, 11 should) in six groups, each with Do and Don't, why, source and how it is checked. Source `src/constitution/rules.js`; page Foundations / Constitution; `CONSTITUTION.md` and `AGENTS.md` generated by `npm run constitution`.
- Protocol for agents: a request that breaks a rule is built as asked, the answer begins with a warning that quotes the rules, and the prototype gets a `ConstitutionBanner` across the top.
- `ConstitutionBanner` (Components): a sticky full-width strip with the broken rules by id, details with Do and Don't, a link to the constitution, no close button; `audit` adds what the page breaks.
- `auditConstitution()` (`src/constitution/audit.js`): contrast, tiny text, touch targets, labels, alt text, heading order, several primary buttons, sideways scroll.
- Registry: `baseui-constitution` (the markdown); `constitution-banner` depends on it.

## Mobile navigation

- No pressed highlight in the Navbar buttons and the Bottom Bar icons (there was a tint on tap); the active destination keeps its pill.

## Progress Bar

- `color`: the fill takes a color of the design system (`brand` by default, `accent`, `success`, `warning`, `error` and the accent colors `blue`, `blue-light`, `green`, `green-light`, `orange`, `pink`, `red`); it is a `data-color` attribute that sets `--bui-progress-color`.
- `sections` (1 to 8): the bar is split into equal sections with a gap and the value fills them one after another. Indeterminate bars are not split. Examples: Colors and Sections.

## Slider range

- `Slider` takes `range`: two thumbs, `value` / `defaultValue` as `[low, high]`, `minStepsBetweenValues`, `showValue` ("20 – 70"), `thumbLabels`. The range version is built on the Base UI Slider; the single one stays a native input. There is no separate Range Slider component or page.

## Switch

- The Switch is the classic one by default: a pill track and a round thumb (tracks 32×20, 40×24, 48×28, thumb 4px from the edge). `shape="rounded"` keeps the previous look, a rounded-rectangle track with an oval thumb.

## Standard tooling: shadcn registry, Tailwind

- The registry is the shadcn format (`registry.json`, `r/<name>.json` with the file contents): `npx shadcn@latest add https://baseuikit.vercel.app/r/<name>.json` installs a component with the shared code (`baseui-core`), the styles (`baseui-styles`) and the icons (`baseui-icons`) it needs. The own `baseui` CLI is removed.
- `tailwind.css`: a Tailwind v4 theme generated from `tokens.css` (`npm run tailwind`): colors (`bg-bg-accent`, `text-fg-primary`, `border-border-primary`, accent colors), `rounded-<n>`, `shadow-low|med|high`, `ease-*`, `mobile:`/`sheet:` breakpoints, `type-*` text styles, `duration-*`, `focus-ring`. All values are `var()` of the tokens, so themes, shape and radius settings keep working.

## JSX, tests, type check

- Sources are JSX: every `h()` call became JSX (a codemod; the render snapshot of all 67 pages stayed identical). `npm run build:js` (esbuild) writes the `.js` next to each `.jsx`; the generated files are not committed (listed in `.gitignore`). Vercel runs the build (`vercel.json`). A few dynamic tags stay `h(Component, props)`.
- Tests (`npm test`): vitest + Testing Library on jsdom: a markup snapshot of every story and behaviour tests (Switch, Checkbox, Button, Tabs, Modal, Select, Text Input, OTP, Pagination, Rating). Rating's star row is now a `group` of toggle buttons, not a `radiogroup` without radios.
- `npm run typecheck`: `tsc` with `checkJs` over `src`, `site` and `examples`.

## Package, types, sources

- No compiled core: Button, Text Input, Select, Typeahead, Dialog, Switch, Checkbox, Radio, Token, Rating, List and OTP Input are readable `h()` sources on `@base-ui/react`; classes are `bui-<component>__<part>`. `lib/components.css` and the compiled chunks are gone (`lib/` keeps the icon bundles).
- React is no longer bundled: the site and examples resolve `react`, `react-dom`, `@base-ui/react/*` through an import map (`vendor/`, `npm run vendor`); an app uses its own React.
- `types/index.d.ts` generated from `describe()` by `tools/build-types.mjs`.
- `package.json` is a package: `exports`, `peerDependencies` react/react-dom, `dependencies` `@base-ui/react`, no top-level `await` in the components.
- `bin/baseui.mjs`: `baseui list | init | add <component…>` copies sources with their imports.

## Icons

- The stroke of outline icons goes from 1 to 2.5 (the catalog control too).
- `Icon` component (`weight="auto"`): the stroke follows the thickness of the text beside the icon; a text bolder than 2.5 can match gets the filled icon. `src/icon-weight.js` holds the rule; `tools/icon-weight.js` applies it to any page and `tools/check-icons.mjs` audits the pages.

## Examples

- A project examples are removed. New example: Probe, a UX research service with mock data (`examples/probe/`): dashboard, templates, a study builder with a live preview, a participant runner (prototype tasks, five-second test, scales, choices), results with click maps and responses, a panel with recruiting, settings; reachable through a Demo scenarios menu.

## Refactor: one system

- Props renamed to the Base UI conventions. Button and Icon Button: `isDisabled` → `disabled`, `isLoading` → `loading`. Clickable Card: `isDisabled` → `disabled`. Selectable Card: `isSelected` / `onChange` / `isDisabled` → `checked` (or `defaultChecked`) / `onCheckedChange` / `disabled`. Table: `isStriped` → `striped`, `hasHover` → `hoverable`, `isStickyHeader` → `stickyHeader`, `isLoading` → `loading`.
- Theme settings: one convention. `motion` and `glass` props write `data-motion` and `data-glass` on the component, the same attributes the theme writes on `<html>`; the old `bui-glass-*` and `bui-motion-*` classes are gone. Floating is read with one hook.
- Shared behaviour in one place: closing on an outside click or Escape (Dropdown, Popover), the sliding highlight (Tabs, Segmented Control, Bottom Bar, OTP Input), media queries (Tooltip, Calendar).
- `data-slot` and `data-size` on every element of the DS components; the example products select them instead of hashed classes.
- Focus: one list per placement (around, inside, flush). Tabs get the radius of their focus ring.
- Alert Dialog uses the DS Button (the destructive action takes the destructive variant).
- Tabs `sm`: 8px between the tab list and the panel, like the other small controls.
- CSS regrouped by component; duplicates merged; unused rules removed.

## Experimental: Astryx alignment

- Documentation in English: Foundations and Components in Astryx order. One page per component, with the same structure everywhere: Playground, Props, Examples, and anchors to each. Important subcomponents are child pages in the menu; minor ones are examples on the parent page.
- Theming: Theme Settings page (preset themes, brand color, rounded or circle shape, base radius, headline and text fonts from Google Fonts, animations off/basic/enhanced, floating elements, glass), applied at once and stored in a cookie. `shape` prop on Button and Segmented Control, `data-shape` on any container.
- Foundations: All Tokens, Color, Icons, Motion, Shadow, Shape, Spacing, Typography.
- Color tokens stay baseui's. Spacing and radius are named by pixels. Motion tokens come from Astryx.
- Avatar (with Group, Group Overflow, Status Dot), Badge, Button (with Icon Button) and Card (with Clickable, Selectable) follow the Astryx API with baseui visuals.
- Added: Banner, Breadcrumbs, Collapsible, Divider, Status (formerly Empty State), Layout, Link, Number Input, Pagination, Popover, Progress Bar, Segmented Control, Skeleton, Slider, Spinner, Table, Tabs, Toast, Tooltip, Alert Dialog.
- Existing compiled components are listed under their Astryx names (Typeahead, Selector, Text Input, Token…).
- Removed: Button Group, Toggle Button (with Toggle Button Group), Metadata List, Status Dot, Stepper, Aspect Ratio, Blockquote, Code, Code Block, Dropdown Menu, Field, File Input, Heading, Icon, Kbd, React Hook Form wrappers, Text, Visually Hidden.
- Sizes use one vocabulary: `xsm · sm · md · lg · xl`. Old names (`small`, `medium`, `large`…) are removed everywhere, including the compiled components.
- Radius follows control height; new tokens `radius-6` and `radius-10`.
- Cleanup: dead CSS and unused code removed; `src/index.js` also exports the compiled components.
- Table rebuilt in the look of the documentation tables and now used by the docs (props and token tables). New: density, dividers, striped rows, hover, sorting, selection, clickable rows, sticky header, truncation, column widths (`pixel`, `proportional`), loading and empty states, children mode.
- Selector: `trigger` lets any element open the list (icon button, button, text); lists now open above dialogs; in the mobile sheet the option text lines up with the dialog content.
- Dialogs: every dialog in a stack has its own dimming layer; the mobile Selector sheet takes the field label as its header (none for icon triggers).
- List and List Item: new size `xsm` (40px); the docs menu uses it.
- Text Input, Selector and Typeahead in size `sm`: 14px value and label text (12px when the label floats).
- Color: hover colors (`*-Hover` tokens) sit next to each base swatch on the Color page. Components use them instead of a computed overlay.
