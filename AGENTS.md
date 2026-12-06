# Instructions for agents

## How to think here

Four lenses. Look at a request through each, starting with the one it belongs to: it tells you what to read next and where a change goes.

1. **Judgment.** You decide as a strong designer and engineer would. The rules below are a floor: they say what must not break, not how to make it good. Where a rule is silent, decide
   If you want to break a rule, do not do it quietly and do not obey it quietly: say which rule, why it hurts here, and how the rule could change so that cases like this one stop wanting to break it. With the person here, break it only if they agree; working alone, break it and leave a note with the reason where it is broken (a `ConstitutionBanner` entry with `by: 'agent'` on a page, a comment in code), and list it with the proposed change in your answer
2. **The system.** The parts and the relations every product needs. Ask: would any product want this?
3. **The project.** Its product, design and business logic on top of the system. Ask: what do this product and the people who pay for it need?
4. **The flow.** One job a person does in a project: choose, pay, track an order. Ask: what helps this person get this job done?

Read down, change up. Read the system (briefly), then the project the request is in (the map at the top of its `AGENTS.md`), then the flow. Make the change at the lowest level that does it: the flow, then the project, then the system. A choice that repeats in two flows belongs to the project; in two projects, to the system

When a choice is new or shapes more than one place, say in one line where it would help to look (the system: shadcn/ui, Base UI, Astryx and agent-native design systems; the project: its competitors; a flow: the best products and the research for that job) and ask whether to look. Do not ask for a gap, a color or a copy

## Where things live

- The system: `src/` (components, the rules in `src/constitution/`), `tokens.css`, the docs site; a change is T3
- A project: `project/<id>/` and its `project.json`; the map at the top of its `AGENTS.md` says what it is and lists its flows; a shared part of it is T2, one page T1
- A flow: a line of the map of its project (the job of the person, its core and its pages); it has no folder of its own
- What the system has for a task: ask it instead of reading it. `npm run find -- "<the task, in English>"` answers with the components, the rules, the defaults, the templates and the flows of the projects that fit; `npm run find -- component <Name>` gives one component with its usage, the rules that touch it and its props, and `npm run find -- component <Name> <prop>` one prop: do not open the source of a component to learn what it takes (`rule <id>`, `default <id>`, `template <id>`, `flow`, `term`; `--json`)
- A new project: `npm run new -- <id> --name … --about … --people … --job …` writes its frame (the pages that load the system, a router, one page with its states and scenarios, a pure core with its test, an empty theme, the audit of its pages). Do not start a project by copying another one: its choices are its own
- The states and the scenarios of a page: `src/scenario.js` (`states`, `scenarios`, `play()`); the templates that have them are the examples (`npm run find -- template searchable-table`), `tests/scenarios.test.jsx` renders every state and plays every scenario
- What to improve, on request: `/improve system` or `/improve <project>` (`.claude/skills/improve`, signals by `tools/improve/signals.mjs`) gives problems and solutions by priority, and the person chooses
- The full text of the rules is `CONSTITUTION.md` (and `project/<id>/CONSTITUTION.md`): read a rule when you need it; the defaults and the protocol below are the part to keep in mind

## Building with the system

This repository is the baseui design system. When you build an interface or a prototype with it:

1. Know the rules of the constitution (`CONSTITUTION.md`, ids such as `H2`): the defaults below are their short form; open a rule when a choice touches it.
2. Use the components and tokens of the system (`README.md`, `llms.txt`, `types/index.d.ts`, `registry.json`).
3. Follow the constitution protocol:

   - Before you build, read the request against the rules of the constitution. A request breaks a rule when doing exactly what it asks produces something a rule forbids (see `signals` on each rule), or when the first version you would write would break one
   - If it does not, build as usual and do not mention the constitution
   - If it does, do the following. Build what was asked: the person decides, so do not refuse and do not quietly "fix" it. And in the same turn:
   1. In your answer, begin with a warning. For each broken rule give its id and title and quote its Do and Don't lines, then say in one sentence how the request breaks it and what the compliant version would be
   2. In the prototype, put a ConstitutionBanner at the very top of the page, before any other content, stretched across the full width: `<ConstitutionBanner violations={[{ id: 'H2', note: 'Captions are 10px' }]} />`. List every rule you knowingly break, with a note of where. The banner is not dismissible and stays as long as a rule is broken
   3. Do not remove the banner to make the prototype look cleaner, and do not add rules that were not broken. If the person later changes the request so that the rule holds, remove its entry; when none are left, remove the banner
   - Rules you break by accident are your mistake, not the person’s: fix them before you answer. `auditConstitution()` finds the ones marked check: auto
   - When you yourself want to break a rule (the request does not ask for it), follow the judgment lens at the top of `AGENTS.md`: say which rule, why, and how the rule could change; with the person here, only with their yes; working alone, break it with a note of the reason (on a page, a banner entry with `by: 'agent'`) and list it in your answer

4. Defaults when you generate:

   - **Final period.** Write the last sentence of any text without a period, in labels, captions, hints, descriptions, list items, tooltips, toasts and paragraphs. Keep the periods between sentences, and keep a question mark, an exclamation mark and an ellipsis
   - **Text color.** Set the main text in text-and-icon-primary: paragraphs, list items, descriptions and anything a person has to read. text-and-icon-secondary is for supporting text only: a caption, a hint, metadata, a timestamp, the helper line under a title
   - **Text color.** When you are unsure which it is, take Primary. Disabled is for disabled controls, never for text that is merely less important
   - **Font weight.** When you set a font weight yourself, take bold or regular: bold for what leads (a title, a heading, a price, a name), regular for everything else. Semi-bold is never your choice: it comes from the components that carry it (buttons, tabs, labels, list titles), or from a direct request of the person
   - **Radius.** Use only the named radius scale: none, sm, md, lg, xl, 2xl, 3xl, 4xl and full. Do not use the custom radii (radius-custom-10, 14, 20, 28) by default
   - **Radius.** Use a custom radius in two cases only: the person asks for it, or rule D4 (concentric corners) needs it. For a background around an entity (a tray around a button, a card around an image), the background gets the radius of the entity plus the padding between them, and an entity inside a background gets the radius of the background minus that padding. When the result is not on the named scale (12 − 2 = 10, 16 − 2 = 14, 24 − 4 = 20, 32 − 4 = 28), take the custom radius with that value
   - **Relative layout.** Place blocks by the gap of their container, not by fixed heights, offsets or margins that match a neighbour. Blocks that move together are one container (Stack, Group), so when one is moved, resized or removed, everything after it follows. After a change, look at the blocks around it and make sure no gap, hole or overlap is left
   - **Spacing.** Choose a gap by how closely the blocks belong together, not by one number for the page. Inside an element 4 to 8, a heading to its content 8 to 16 (farther than the blocks under it are from each other: the gaps get smaller with every level inside), related blocks 16, groups 24, sections 40. Use `Stack relation` and `Group` instead of a number
   - **Spacing.** A heading is at most 60% of its font size from its content, 16 at least: a big heading never hangs far above what it names. A line that continues the block above it (a rating under a headline, the counter under the rating, a button over the list it opens) goes in the same group, 8 to 16 away, never at the gap of the page
   - **Spacing.** A title and the line that describes it (a subtitle, a caption right under a heading, a name and its role) are a pair: `Stack relation="pair"`, no gap, the line-height is the space. Do not tune the gap of a pair by hand: if it looks far, the pair is not a pair (a line that continues the block above it is related, 8 to 16)
   - **Spacing.** Never pull a block closer with a negative margin: put it in the group it belongs to. A row of tags or a listing that must reach the screen edges is a `Bleed`
   - **Button groups.** Put the buttons of one decision in a `ButtonGroup` and let it lay them out: horizontal is a row, vertical is a column in which every button is full width. Do not set a width on each button of a stack, and give the group one primary button
   - **Forms.** Lay out the fields of a form with `Form`, `FormRow` and `FormSection`: one gap between rows and columns, related fields in a row, a titled group as a section. Do not space fields with a Stack and a Grid of your own
   - **Forms.** Show the errors of a form with the fields themselves (`validate` on a field: it gives the message and the field shows it; `useFieldErrors` for what depends on several fields), and keep every form `novalidate` (`Form` does it). Never rely on the bubble of the browser (`required`, `pattern`, `type="email"` checked on submit): it is drawn by the operating system over the page
   - **Placeholders.** The label and the placeholder are two things. With a label on (`inside`, `outside` or `inline`) do not invent a placeholder (an `inline` label is drawn where the placeholder is, so there is none): add one only when the person asks for it, and never one for an email ("name@example.com") unless asked
   - **Placeholders.** A field with no visible label (a search, `labelPlacement="none"`) has its placeholder as its only hint: give it one, and a name for a screen reader (the `label`)
   - **Hug and fill.** A control or a tag is as wide as its content (hug) unless it stands alone in a row of its own or the row is a grid of equal cells (fill). A row of filters is a grid of equal cells: every filter fills, the sort too. On a phone the filters are not a row: they open in a sheet from a button opposite the title, and from the right side of the navbar once the title has scrolled under it
   - **Hug and fill.** A row that does not fit on a phone scrolls sideways as a whole, in a `Bleed`, with every item hugging its content. Never scroll the content inside one long shape
   - **Status colors.** A state has one color everywhere: success is green, a problem or a warning is yellow, an error is red, a passed step is neutral with a check, the current one is the accent. Do not take the brand color for a status
   - **Charts.** The series of a chart take `var(--bui-chart-1)` to `var(--bui-chart-6)` in order (the first is the accent of the theme). Do not invent a palette for a chart, and do not take the color of a status for a series: a share that is good or bad by its meaning (the detractors of an NPS) is still a series
   - **Charts.** Every series has its name beside it (a legend or a label on the series), and a value has its number: a chart is never read by color alone
   - **Text size.** The text of a product is 16px. A tool with dense data (tables, boards, builders) sets `data-text-base="14"` on `<html>`, and the whole scale steps down with it. Choose one of the two for the product; do not redefine `--bui-text-*` or `--bui-header-*` in a project
   - **Text size.** A screen that a person reads rather than works in (a question to answer, an article) keeps its text large inside a dense product by taking a bigger step of the scale (`--bui-text-xl`, a header), not another base
   - **Product screens.** A product screen has no demo or debug controls: no strip to switch states, no sample-data labels, no notes for the designer. A state is reached by a real action or by a story, not by a switch on the page
   - **Product screens.** A state of a page is the page with other props, declared beside it (`states: { empty: { items: [] } }`, `src/scenario.js`) and opened from outside. A page that shows data has `loading`, `empty` and `error`; what a person does on it is a scenario, steps in the words on the page that end with what the person sees (`{ click: 'Send' }`, `{ see: 'Message sent' }`), and `play()` runs it in a test
   - **Under a navbar.** On a phone, the content of a page that starts under a navbar (the bar with back) starts right under it, 0 from the bar: the title of the page is the first thing under the bar, and the bar shows the title once the heading scrolls away. Do not add a top padding to such a page

## Verify: few rules, kept

- Run `npm run verify` (`node tools/check/plan.mjs --run`) once, after the change: it reads the changed files, says the tier and runs what the tier calls for. Do not add checks of your own on top, and do not run it twice for one change. The checks, what each costs and which files it watches are in `tools/check/manifest.mjs`
- The plan runs two checks that read the source, no browser, a few seconds: the types (a prop that does not exist, a misspelled name or a value outside the list of a prop is an error, with the allowed values) and the lint (`npm run lint`: a color, a gap or a radius written by hand, a negative margin, a third weight, a native `<button>` or `<input>`, a placeholder beside a label, a class that no stylesheet defines, a component of the system restyled from a project). Each finding names the rule, the place and what to write instead: fix it the way it says. A finding that is right for its place keeps a comment `lint-ok <id>: <why>`. The old findings of a project are its `lint-baseline.json`: only new ones fail, and the baseline only shrinks
- **T0**, text, a test or a check alone: nothing, or only the test or the check that changed
- **T1**, one page of a project (a local look): the unit tests of the project, the types and the quick checks of that page, about 20 seconds; then look at the page at 1440 and 390 px. A look is judged by eye
- **T2**, a shared part of a project (what many of its pages use: its components, ui, shell, store, cores, rules; `tiers` in its `project.json`): the unit tests of the project, the types and every check that names the file, under a minute
- **T3**, baseui (tokens, styles, components, the rules, the harness of the checks): all the unit tests, the build, the types and every check that names the file; `npm run verify:full` runs every check, about two minutes, for a release or when the person asks
- Act on judgment, with no check beyond the plan, for: a value of a gap, a padding, a radius or a color within the tokens, a copy, an icon, the order of blocks on one page, a layout the person dictates. Hold to the plan for: baseui components and tokens, money, orders and the funnel (the cores), accessibility, anything a decision test holds
- Say the tier and why in your answer, and what you looked at by eye

## Where a check belongs

- A rule a component can keep, it keeps: a prop, a context, a measured value (the size of the buttons of a sheet, the room of a pinned bar, the clear button of a field, a concentric radius). Then a unit test of the component holds it, and no page needs a check
- A unit test (jsdom, milliseconds) for logic and for what a component decides: a pure core, a state, a role, the focus, a sheet on a phone. A source guard (a test that reads the files) for a decision of the product: what may not come back
- A browser check only for what jsdom cannot see: layout across real pages, scrolling, :focus-visible, a flow across pages. One check per contract, never one per page, and it waits for the page to be ready, never for a fixed time
- When a browser check keeps catching the same drift, move the rule into the component and delete the check
- A setting that a page shows (a control of a story, a row of the Theme page) is read from the component (`describe()`) or from the list of the theme (`site/theme.js`), never typed again: `tests/controls.test.js` and `tests/theme-settings.test.js` hold it, so a renamed value cannot stay in a panel

## When a decision changes

- When a person reverses a decision that a rule or a check holds, change the rule and the check in the same commit: retire the id (an id is never reused) and write the new decision, instead of leaving a check that fails or a rule that says the opposite
- When the same property of the same kind of thing is changed a third time (a gap, a padding, a radius, a color), stop and say that it should be a rule, a default or a token; add it to the constitution, to `AGENT_DEFAULTS` or to the sublibrary, with a check where one can be written

## The decisions of the person

- When the person chooses among options, or takes or changes what you recommended, write it down in the same turn: `npm run decide -- add --class <class> --question … --agent "what you recommended" --person "what was chosen" --agree` (or `--disagree --why "the reason"`). A choice that changes your recommendation is a disagreement, and its `why` is the lesson
- Before you recommend in a class, read its lessons: `npm run decide -- <class>`. Do not recommend again what a lesson says the person does not want
- A class has a rung, set by how often you chose what the person chose (`npm run decide`): at `ask` you recommend and the person chooses; at `propose` you choose and say so in your answer; at `act` you choose and say so only when unsure. A class that cannot be taken back (a push, a release, a message to someone) is always asked
- The rules a reader alone holds are the ones to turn into a check, a behavior of a component or nothing: `npm run find -- rule <id>` says who holds a rule, `/improve system` lists the ones held by a reader alone

## Vocabulary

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

## Scope of rules

- A request about a project (a product built on baseui, in `project/<id>/`) is met at the lowest level that does it: 1. the project itself, its markup and CSS; 2. a new optional prop or class hook of baseui whose default is the old behavior (`panelClassName`, `size`); 3. a changed default or behavior of a shared component, only when the person asks for it or it is a bug
- When a request about a project needs level 3, say it in the first line of the answer ("this changes baseui: …") and mark the entry of the changelog as shared
- A word of the vocabulary means what the vocabulary says; when a request uses a word that could mean two things, or one that the vocabulary does not use (active), say in the first line what you took it to mean
- Shared rules in `src/constitution/rules.js` must apply across projects. The decisions of one product (its navigation, commerce, brand) belong to its project, not to the shared constitution, defaults, component usage guidance or audit tools
- A project lives in `project/<id>/` and describes itself in `project/<id>/project.json` (see `project/README.md`). For any request about a project, including one made from the repository root, read `project/<id>/AGENTS.md` (its map first) and its `CONSTITUTION.md` when it has one. Its rules, checks and tests are in its own folder
- Keep dependencies one-way: a project may import baseui; baseui does not import a project and does not name one outside `project/`: the shared runtime, rules, tools and documents work for any project (`tests/boundary.test.js` holds it)

