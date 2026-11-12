# Verdict

A product for small teams that decide which hypotheses to test first, built on baseui to test a whole product in one folder (`project/README.md`). Sample data, no server: the browser keeps the state (localStorage).

**The problem.** Ideas live in chats, tables and documents. They are hard to compare, nobody agrees on the priorities, and a month later nobody remembers why one hypothesis was taken and another was not.

**The idea.** The service is for teams: the demo starts signed in as the owner of a team, and a person can sign out and in as another one (a member has fewer rights: the owner manages the sources and deletes). What each person does is written in the history of actions. Hypotheses show who added them.

A decision starts from what people ask for. The **Requests** section collects the requests from sources the team turns on and off or adds (chat, mail, interviews, reviews, surveys), the AI sorts them by topic as they arrive and gives each topic a title, in two groups: the ones that fit a hypothesis the team has, and the ones a new hypothesis can be made from, and a suggestion becomes a hypothesis (the title is its name, the number of requests is its demand) or adds its requests to a hypothesis the team already has. The AI here is a fixed set of rules over the words of a request: there is no server.

A decision has three parts, and the product walks the team through them in one place:

1. **See and compare** the hypotheses: the facts (requests, estimate), the assumptions the team makes (value, confidence) with their reasons, the expected benefit and the benefit per day. A table, as in the list view of Jira Product Discovery and the grid of Productboard: a row for an idea, the facts and the score as sortable columns, a checkbox that puts the row in the plan; and a map (time against benefit), as the matrix of both.
2. **Choose for the week.** The capacity (5 days by default) is a budget: the product finds the set of hypotheses that gives the most benefit and fits it, and says in one line how stable the advice is when the assumptions move. The demand and the value count equally; the only parameter is the free days of the week (5 by default), in a popover.
3. **Record the decision.** What was decided, why this and not the rest (a reason for each rejected idea, pre-filled from the numbers and editable), how the team will know it worked and when it will look again. The log keeps the numbers as they were, lets the team mark the outcome, and copies the record as text.

## The model (`example/core.js`, held by `tests/core.test.mjs`)

Requests are not the value: *Collaborative editing* has the fewest requests and may be the most valuable (they come from the biggest teams). So the score has two kinds of input:

- **Facts** the team has: requests per month, the estimate in days.
- **Assumptions** of the team, each with its reason shown next to it and a slider to disagree: value (1 to 5) and confidence (percent). The values in `example/data.js` are the assumptions of this example, explained there.

`benefit = (demand × w + worth × (1 − w)) × confidence`, where demand is the requests as a share of the largest, worth is the value as a share of 5, `w` is how much the team lets the demand count (a slider). `perDay = benefit ÷ days`. The best plan is exact (every set that fits the capacity is tried), and the **stability** moves the assumptions 240 times (the weight 20 to 80 percent, the value ±1, the confidence ±20 points) and counts how often the advice stays the same.

With the data of the task (3 days) the advice is *Export to PDF* and *Contextual hints*, not *Autosave*, although *Autosave* has the most requests: two cheap ideas give more benefit than one expensive one, and the product says so and shows the close alternative.

## Places

- **Example** (`example/`): `#/` the hypotheses (a table or a map, the plan of the free days and the best set), `#/work` the tasks in work (the hypotheses of the decisions that are being carried out), `#/h/:id` one hypothesis in a drawer, `#/requests[/:topic]` the requests and their suggestions (the first tab, the home), `#/decide`, `#/decisions[/:id]` the decisions as a table. 
- **Showcase** (`index.html`, `showcase/`): the colors and the components of the project.
- **Theme** (`verdict.css`): a green accent on the light and the dark theme of baseui.
- **Components** (`components/`): `CapacityBar`, `BubbleChart`, `Dots` and `ShareBar`; they depend on baseui only. Entry: `baseui-kit/project/verdict`.

## Checks

- `tests/core.test.mjs` (vitest): the score, the plan, the stability, the words, the record.
- `tools/check/flow.mjs` (a browser check, `project.json` → `checks`): the three scenarios end to end, on a desktop and on a phone.
- `tools/check/constitution.mjs`: the audit of the constitution on every page.
