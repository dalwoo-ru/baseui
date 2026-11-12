# Verdict

A product for small teams: the requests of people come from several sources, they are sorted by topic, a topic becomes a hypothesis or joins one, and the team decides what to do with each hypothesis. Built on baseui to test a whole product in one folder (`project/README.md`). Sample data, no server: the browser keeps the state (localStorage).

## The flow

1. **Requests come in** from the sources the team turns on and off (chat, mail, interviews, reviews, surveys).
2. **They are sorted by topic as they arrive**, by the AI (here a fixed set of rules over the words of a request: there is no server). Every topic has a title.
3. **A topic or a request becomes a hypothesis or joins one**: the button "Прикрепить" opens a dialog with two tabs, a new hypothesis (the title of the topic is its name) or an existing one (the one the topic fits is chosen). The number of requests of a hypothesis is not typed: it is the requests attached to it.
4. **The hypotheses wait for a decision** in the second section. The team reads a hypothesis (its assessments with their reasons), edits it in a dialog of its own, and decides: do it, do not, wait for more signals, put it off, with the reason.

5. **What the team does is planned** in the third section: the hypotheses with the decision "Делаем" wait for a sprint on the right, and the sprints stand on the left, each with the days it has and the days the hypotheses in it take. A hypothesis goes into a sprint with the button "В спринт", moves to another or comes out of it from its menu. A sprint that is too full says so, and does not forbid it.

The decisions as solutions of the problems (not what to do with a hypothesis) are not here: they will be recorded somewhere else.

The demo starts as a product in use: twelve hypotheses (some decided, some in sprints), seventy requests from five sources, most of them already attached, and the history of what the team did in the last weeks.

The service is for teams: the demo starts signed in as the owner of a team, and a person can sign out and in as another one (a member has fewer rights: the owner manages the sources). What each person does is written in the history of actions.

## The model (`example/core.js`, held by `tests/core.test.mjs`)

Requests are not the value. A hypothesis has **facts** (the requests attached to it, the complexity in days) and **assumptions** of the team (the value and the confidence: not rated, low, medium, high, very high, each with a reason). The score is an aid to read the list, not a verdict:
`benefit = (demand × w + worth × (1 − w)) × confidence` with the demand and the value counting equally, `perDay = benefit ÷ days`. A hypothesis that is not rated counts as a middle value with a low confidence.

## Places

- **Example** (`example/`): `#/requests` the requests (by topic or as a list, all or only the new, with a search and the sources), `#/` the hypotheses (the ones that wait for a decision, or all), `#/h/:id` one hypothesis in a drawer, `#/planning` the sprints, `#/activity` the history of actions. A grey page with white islands, three tabs. The site is 1280 px wide and has no phone layout: a narrower window shows the same layout scaled down.
- **Showcase** (`index.html`, `showcase/`): the colors of the project.
- **Theme** (`verdict.css`): black and white for now, over the light and the dark theme of baseui.

## Checks

- `tests/core.test.mjs` (vitest): the score, the unrated state, the topics of the requests, their groups and the decisions.
- `tools/check/flow.mjs` (a browser check, `project.json` → `checks`): the flows end to end, on a desktop and on a phone.
- `tools/check/constitution.mjs`: the audit of the constitution on every page.
