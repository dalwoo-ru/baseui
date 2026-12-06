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

- The system: `src/` (components, the rules in `src/constitution/`), `tokens.css`; a change is T3. A project: `project/<id>/`, the map at the top of its `AGENTS.md` (read it for any request about the project); a shared part of it is T2, one page T1. A flow is a line of that map, not a folder
- Ask the system instead of reading it: `npm run find -- "<the task, in English>"` (the components, rules, defaults, templates and flows that fit), `npm run find -- component <Name> [<prop>]`, `rule <id>`, `default <id>`. Do not open the source of a component to learn what it takes
- A new project: `npm run new -- <id> --name … --about … --people … --job …`, never a copy of another project
- The rules in full are `CONSTITUTION.md`: read one when a choice touches it. What to improve, on request: `/improve system` or `/improve <project>`

## Building with the system

- Build with the components and the tokens of the system. The lines below are the defaults to keep in mind; each is held by a check that says what to write instead, and its full text is `npm run find -- default <id>`
  - No period after the last sentence of a text (`punctuation`)
  - Main text is text-and-icon-primary; secondary is for captions, hints and metadata only (`typography`)
  - Bold for what leads, regular for the rest; never set semi-bold yourself (`weight`)
  - Only the named radius scale; a custom radius only for concentric corners (`radius`)
  - Place blocks by the gap of their container (`Stack`, `Group`), never by offsets or negative margins (`layout`)
  - A gap says how closely blocks belong: `Stack relation` (pair 0, tight 8, related 16, group 24, section 40), not a number (`spacing`)
  - The buttons of one decision go in a `ButtonGroup`, with one primary (`buttons`)
  - Fields go in `Form`, `FormRow`, `FormSection`; errors are shown by the fields (`validate`), never by the browser (`forms`)
  - No placeholder beside a label; a field with no visible label has a placeholder and a `label` for a screen reader (`placeholders`)
  - A control hugs its content unless it is alone in its row; a row that does not fit on a phone scrolls as a whole in a `Bleed scroll` (`hug-fill`)
  - Success is green, a warning yellow, an error red; a status color is never decoration (`status-colors`)
  - Series of a chart are `--bui-chart-1` to `-6` in order, each with its name; a bar is as long as its number says (`charts`)
  - Text is 16px, or `data-text-base="14"` on `<html>` for a tool with dense data; no type scale of your own (`text-size`)
  - No switch of states on a page: a state is the page with other props (`src/scenario.js`); a page with data has empty and error; sample data is small and written by hand (`product-screens`)
  - On a phone a page under a navbar starts right under it: no top padding (`navbar-start`)
- When doing exactly what a request asks breaks a rule of the constitution: build it as asked, begin your answer with a warning (the id and the title of the rule, its Do and Don't, the compliant version in one sentence) and put `<ConstitutionBanner violations={[{ id: 'H2', note: '…' }]} />` at the top of the page; it stays while the rule is broken. A rule you break by accident you fix before you answer. A rule you want to break yourself: the judgment lens above

## Verify

- Run `npm run verify` once after the change: it reads the changed files, says the tier (T1 one page of a project, T2 a shared part of a project, T3 baseui) and runs what the tier calls for. Each finding names the rule, the place and what to write instead: fix it that way, or keep it with a comment `lint-ok <id>: <why>`. Do not add checks of your own on top
- A look is judged by eye: after a change of a page, look at it at 1440 and 390 px. Act on judgment for a gap, a color or a copy within the tokens; hold to the plan for components, tokens, money and accessibility
- Say the tier in your answer, and what you looked at by eye

## Scope

- A request about a project is met at the lowest level that does it: 1. the project; 2. a new optional prop of baseui whose default is the old behavior; 3. a changed default of a shared component, only when the person asks or it is a bug: then say "this changes baseui: …" in the first line and mark the changelog entry as shared
- The decisions of one product belong to its project (`project/<id>/`, its own rules, checks and tests). baseui does not import a project and does not name one outside `project/`
- When the person chooses otherwise than you recommended, write the lesson in the same turn: `npm run decide -- add --class <class> --question … --agent … --person … --why …`. Before you recommend what to do next or where a change goes, read the lessons: `npm run decide`
- Changing a rule, a check or a component of the system: read "Changing the system" in `CONSTITUTION.md` first

## Vocabulary

A word means this and nothing else; when a request uses a word that could mean two things, or `active`, say in the first line what you took it to mean.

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

