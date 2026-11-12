# Instructions for Verdict

## The map

- **What:** a service that helps a small team decide which hypotheses to test first: it compares ideas by expected benefit and cost, fits them into the capacity of the week and keeps the decision with its reasons
- **Who:** product teams of a few people who collect ideas in chats, tables and documents; they fear that the loudest request wins, and that nobody will remember why one idea was taken and another was not
- **Business:** a team that decides faster and can explain a decision keeps using the product; the log of decisions is what a team returns to
- **Look at:** Jira Product Discovery (a ranked list with a score and a matrix of two fields), Productboard and ICE scoring (one simple score, the formula out of sight), Canny and decision logs (a vote is one signal; keep the reasoning beside the number)
- **Flows:**
  - Sign in and work as a team: sign in as a person of a team, with the rights of the role, and have what each person does written down (`example/login.jsx`, `example/shell.jsx`, `example/activity.jsx`, `example/store.jsx`, `example/data.js`)
  - Collect the requests: see what people ask for, from several places, sorted by topic with a title for each, and turn a suggestion into a hypothesis or add it to one the team has (`example/requests.jsx`, `example/add-dialog.jsx`, `example/core.js`, `example/data.js`)
  - Compare hypotheses: see the ideas side by side on one list and on a map, with their cost, demand and the assumptions behind the value (`example/core.js`, `example/overview.jsx`, `example/hypothesis.jsx`, `example/edit-dialog.jsx`)
  - Choose for the week: see which set of ideas gives the most within the free days of the period, take it into the plan and fix the decision (`example/core.js`, `example/overview.jsx`, `example/plan-bar.jsx`, `example/store.jsx`)
  - Record the decision: write down what was decided, why this and not the rest, and how the team will know it worked; come back when the review is due (`example/decide.jsx`, `example/decisions.jsx`, `example/core.js`)
  - Carry out: see the hypotheses of the decisions that are being carried out as tasks in work, and open the result of a decision when it is known (`example/work.jsx`, `example/decisions.jsx`, `example/data.js`)

## Working in the project

- Read the root `AGENTS.md` first: the lenses, the defaults and the checks. This project has no rules of its own yet; its tests are in `project/verdict/tests` and its checks in `project/verdict/tools/check`
- Generated from `project/verdict/project.json` by `tools/build/projects.mjs`: change the map there
