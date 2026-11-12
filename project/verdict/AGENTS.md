# Instructions for Verdict

## The map

- **What:** a service that collects the requests of people from several sources, sorts them by topic, turns a topic into a hypothesis or adds it to one the team has, and lets the team decide what to do with each hypothesis
- **Who:** product teams of a few people who collect ideas in chats, tables and documents; they fear that the loudest request wins, and that nobody will remember why one idea was taken and another was not
- **Business:** a team that sees what people ask for and decides about every hypothesis keeps the requests and the reasons in one place
- **Look at:** Jira Product Discovery (a ranked list with a score and a matrix of two fields), Productboard and ICE scoring (one simple score, the formula out of sight), Canny and decision logs (a vote is one signal; keep the reasoning beside the number)
- **Flows:**
  - Sign in and work as a team: sign in as a person of a team, with the rights of the role, and have what each person does written down (`example/login.jsx`, `example/shell.jsx`, `example/activity.jsx`, `example/store.jsx`, `example/data.js`)
  - Collect the requests: see what people ask for, from sources the team turns on and off, sorted by topic with a title for each, and turn a topic into a hypothesis or attach it to one the team has (`example/requests.jsx`, `example/link-dialog.jsx`, `example/add-dialog.jsx`, `example/core.js`, `example/data.js`)
  - Decide about the hypotheses: see the hypotheses that wait for a decision with their cost, demand and assessments, read one, edit it, and decide: do it, do not, wait for more signals, put it off (`example/overview.jsx`, `example/hypothesis.jsx`, `example/edit-dialog.jsx`, `example/decision-dialog.jsx`, `example/core.js`)
  - Plan the sprints: see the hypotheses that the team does and that wait for a sprint, put one into a sprint with the days it has, move it to another or take it out (`example/planning.jsx`, `example/store.jsx`, `example/data.js`)

## Working in the project

- Read the root `AGENTS.md` first: the lenses, the defaults and the checks. This project has no rules of its own yet; its tests are in `project/verdict/tests` and its checks in `project/verdict/tools/check`
- Generated from `project/verdict/project.json` by `tools/build/projects.mjs`: change the map there
