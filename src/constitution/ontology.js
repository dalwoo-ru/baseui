// The ontology: how to think about a request here. It is the first thing an agent reads (the top of AGENTS.md), before the rules,
// so that the rules are read as a floor under judgment and not as the whole of the work.
//
// Four lenses of thought. They are not the folders of the repository: the technical layout (WHERE) usually follows them, but need not
// (a flow can live in a shared core of a project; a choice of the system can first appear in a project).
// tests/ontology.test.js keeps the top of AGENTS.md short and first.

export const LENSES = [
  {
    id: 'judgment',
    name: 'Judgment',
    text: [
      'You decide as a strong designer and engineer would. The rules below are a floor: they say what must not break, not how to make it good. Where a rule is silent, decide',
      'If you want to break a rule, do not do it quietly and do not obey it quietly: say which rule, why it hurts here, and how the rule could change so that cases like this one stop wanting to break it. With the person here, break it only if they agree; working alone, break it and leave a note with the reason where it is broken (a `ConstitutionBanner` entry with `by: \'agent\'` on a page, a comment in code), and list it with the proposed change in your answer',
    ],
  },
  { id: 'system', name: 'The system', ask: 'would any product want this?', lookAt: 'shadcn/ui, Base UI, Astryx and agent-native design systems', text: ['The parts and the relations every product needs'] },
  { id: 'project', name: 'The project', ask: 'what do this product and the people who pay for it need?', lookAt: 'its competitors', text: ['Its product, design and business logic on top of the system'] },
  { id: 'flow', name: 'The flow', ask: 'what helps this person get this job done?', lookAt: 'the best products and the research for that job', text: ['One job a person does in a project: choose, pay, track an order'] },
];

/** The top of AGENTS.md. */
export function ontologyLines() {
  const [judgment, ...levels] = LENSES;
  return [
    '## How to think here',
    '',
    'Four lenses. Look at a request through each, starting with the one it belongs to: it tells you what to read next and where a change goes.',
    '',
    `1. **${judgment.name}.** ${judgment.text[0]}`,
    `   ${judgment.text[1]}`,
    ...levels.map((l, i) => `${i + 2}. **${l.name}.** ${l.text[0]}. Ask: ${l.ask}`),
    '',
    'Read down, change up. Read the system (briefly), then the project the request is in (the map at the top of its `AGENTS.md`), then the flow. Make the change at the lowest level that does it: the flow, then the project, then the system. A choice that repeats in two flows belongs to the project; in two projects, to the system',
    '',
    `When a choice is new or shapes more than one place, say in one line where it would help to look (the system: ${levels[0].lookAt}; the project: ${levels[1].lookAt}; a flow: ${levels[2].lookAt}) and ask whether to look. Do not ask for a gap, a color or a copy`,
    '',
  ];
}

/** Where things live: the technical map, apart from the lenses. */
export const WHERE = [
  'The system: `src/` (components, the rules in `src/constitution/`), `tokens.css`, the docs site; a change is T3',
  'A project: `project/<id>/` and its `project.json`; the map at the top of its `AGENTS.md` says what it is and lists its flows; a shared part of it is T2, one page T1',
  'A flow: a line of the map of its project (the job of the person, its core and its pages); it has no folder of its own',
  'What the system has for a task: ask it instead of reading it. `npm run find -- "<the task, in English>"` answers with the components, the rules, the defaults, the templates and the flows of the projects that fit; `npm run find -- component <Name>` gives one component with its usage, the rules that touch it and its props, and `npm run find -- component <Name> <prop>` one prop: do not open the source of a component to learn what it takes (`rule <id>`, `default <id>`, `template <id>`, `flow`, `term`; `--json`)',
  'A new project: `npm run new -- <id> --name … --about … --people … --job …` writes its frame (the pages that load the system, a router, one page with its states and scenarios, a pure core with its test, an empty theme, the audit of its pages). Do not start a project by copying another one: its choices are its own',
  'The states and the scenarios of a page: `src/scenario.js` (`states`, `scenarios`, `play()`); the templates that have them are the examples (`npm run find -- template searchable-table`), `tests/scenarios.test.jsx` renders every state and plays every scenario',
  'What to improve, on request: `/improve system` or `/improve <project>` (`.claude/skills/improve`, signals by `tools/improve/signals.mjs`) gives problems and solutions by priority, and the person chooses',
  'The full text of the rules is `CONSTITUTION.md` (and `project/<id>/CONSTITUTION.md`): read a rule when you need it; the defaults and the protocol below are the part to keep in mind',
];

/** The map of a project, from the `map` of its project.json: what an agent reads first about a project. */
export function projectMapLines(project) {
  const m = project.map;
  if (!m) return [];
  return [
    '## The map',
    '',
    `- **What:** ${m.about}`,
    `- **Who:** ${m.people}`,
    ...(m.business ? [`- **Business:** ${m.business}`] : []),
    `- **Look at:** ${m.lookAt}`,
    '- **Flows:**',
    ...m.flows.map((f) => `  - ${f.name}: ${f.job} (${f.files.map((x) => `\`${x}\``).join(', ')})`),
    '',
  ];
}

/** How the decisions of the person are kept and what the agent may decide alone (tools/lib/decisions.mjs holds the classes and the numbers). */
export const DECISIONS = [
  'When the person chooses among options, or takes or changes what you recommended, write it down in the same turn: `npm run decide -- add --class <class> --question … --agent "what you recommended" --person "what was chosen" --agree` (or `--disagree --why "the reason"`). A choice that changes your recommendation is a disagreement, and its `why` is the lesson',
  'Before you recommend in a class, read its lessons: `npm run decide -- <class>`. Do not recommend again what a lesson says the person does not want',
  'A class has a rung, set by how often you chose what the person chose (`npm run decide`): at `ask` you recommend and the person chooses; at `propose` you choose and say so in your answer; at `act` you choose and say so only when unsure. A class that cannot be taken back (a push, a release, a message to someone) is always asked',
  'The rules a reader alone holds are the ones to turn into a check, a behavior of a component or nothing: `npm run find -- rule <id>` says who holds a rule, `/improve system` lists the ones held by a reader alone',
];
