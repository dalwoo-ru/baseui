---
name: improve
description: The self-improvement loop of baseui and of its projects. Use it when asked what to improve, what the problems of the system or of a project are, or with /improve system | /improve <project>. It gives a prioritized list of problems and of possible solutions, and the person chooses; nothing is changed before that.
---

# Improve: problems and solutions, by priority, for the person to choose

The loop is run on request, for the design system (`/improve system`) or for one project (`/improve <id>`). It ends with a choice of the person, not with a change. Nothing of it is stored in the repository: the signals are computed again each time.

## 1. Gather

- **Signals**: `node tools/improve/signals.mjs system`, or `node tools/improve/signals.mjs <id> --pages` for a project (the share of what the system draws on its pages needs a browser). They are numbers, not verdicts.
- **Dead CSS of a project**: `node tools/improve/dead-css.mjs <id>` (about a minute, opens a browser) lists the rules of its stylesheets that change nothing on any page of its `crawl` at a desktop and a phone (the value is already what the rule sets, or a later rule wins), and the rules that never match. It cannot see a state the crawl does not reach, so read the list before deleting.
- **Data and context, when connected**: an analytics connector, an issue tracker, a document or a message the person gave. Use them first for what they cover (real metrics beat a guess); say what you used.
- **Judgment**: read what the numbers point at (the files, the CSS, the pages), and what they cannot see: a muddled concept, two ways of doing one thing, a flow that makes a person work, a missing state.
- **Looking outside**: when a problem is new or its solution is architectural, propose in one line where to look (other design systems; the competitors of the project; the best practice of the flow) and ask, as the ontology says. Without data, the product side of a project is best practice and judgment: say so.

## 2. The goals

**The system** (not a fixed list):
- Universality: a project should not have to fight the system (its CSS overrides `.bui-*`, its own copies of system components, its rules that are really general)
- Simplicity: few concepts, few props, one way to do a thing, short instructions
- Scale: a new project, a new component or a new rule costs little and does not touch the tools
- Quality for the least resources: what a check, a byte or a line buys; flaky or slow checks; weight
- The efficiency of every project: how much of it the system draws (`drawnBySystemPercent`, the token share of its CSS, the system components it uses against its own)

**A project**:
- System side: the same, locally: numbers where tokens and relations should stand, one thing done differently in two flows, a property changed again and again, own components that the system has or should have, slow checks
- Product side: for each flow of its map (the job of the person, who pays and what they fear): friction (steps, clicks, fields to the goal), states without a screen (empty, error, loading), trust and clarity, speed; and new functionality that the job, the competitors or the best practice suggests

## 3. The answer

Two lists, each by priority: **impact × confidence ÷ cost**. Impact: on which goal and how much. Confidence: higher with a number or data, lower for a hypothesis (mark it). Cost: the tier of the check and how many places change.

```
Problems (by priority)
1. <problem> · goal · evidence (a number, a file, a page) · how much it hurts
2. …

Solutions (by priority, each tied to a problem)
1. <solution> → problem 1 · level (flow / project / system, the lowest that does it) · cost (tier, files) · risk · the signal it should move
   alternative: …
2. …

Quick wins: 2, 5 · Strategic: 1, 3
Which do we take?
```

Keep it to what matters: about five to eight problems, one to three solutions each. Group the small ones into one line.

## 4. After the choice

Do the chosen solutions as any other work (the lenses of `AGENTS.md`, `npm run verify`). Then run the same signal again and show before and after in the answer. Do not write a report file.
