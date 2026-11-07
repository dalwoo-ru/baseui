# Projects

baseui is a design system: tokens, components, rules. A **project** is a product built on it, with its own components, rules, theme and pages. A project lives in its own folder, `project/<id>/`. The system does not know any project by name: everything it does for a project it reads from the file that the project keeps about itself, `project/<id>/project.json`.

Published: the list of projects is `/project/`, a project is `/project/<id>/` (its showcase) and `/project/<id>/example/` (its pages).

## The folder of a project

```
project/<id>/
  project.json      what baseui reads (below)
  README.md         what the project is and how to work on it
  AGENTS.md         instructions for agents working on the project (generated from the rules and the notes of the project)
  CONSTITUTION.md   the rules of the project (generated)
  constitution/     the rules of the project, with their own ids; they are never added to the shared constitution
  components/       the components of the project, built on baseui
  example/          the pages of the product
  showcase/         the pages that show the project's theme, type and colors
  tests/            unit tests of the project (vitest)
  tools/            builds, browser checks and audits of the project
  index.js, index.d.ts   the entry that a consumer opts into: baseui-kit/project/<id>
```

## project.json

| Key | What it is for |
|---|---|
| `id`, `name`, `description` | the list of projects |
| `map` | what an agent reads first about the project, at the top of its `AGENTS.md`: `about`, `people` (who uses and pays, and what they fear), `business`, `lookAt` (whom to compare with), `flows` (`name`, the `job` of the person, the `files` of its core and pages; a test checks they exist). A flow is a line of the map, not a folder |
| `entries` | `showcase` and `example`: the pages of the project, relative to its folder |
| `importmapPages` | the pages that get the import map of the vendored libraries (`npm run vendor`) |
| `constitution` | a script that writes the constitution and the agent instructions of the project (`npm run constitution` runs it) |
| `tiers` | globs of the project by what a change of them is: `text`, `test`, `check`, `shared` (a part many pages use), `page` (one page). `npm run verify` picks what to run by them |
| `checks` | the browser checks of the project: `name`, `script`, `cost` (seconds), `touches` (globs; `~/` starts from the root of the repository) |
| `crawl` | what `tools/improve/dead-css.mjs` opens to find the dead rules of the project's CSS: `page`, the `routes` (hashes) and a `seed` script (`export default async (page) => …`) that puts the app in a state worth looking at (signed in, a cart) |
| `fixtures` | pages of the project that the checks of baseui sweep, for example `sizes` and `breadcrumbs` |

## Rules

- A project may import baseui. baseui does not import a project and does not name one outside `project/` (`tests/boundary.test.js` holds it).
- A request about a project is met at the lowest level that does it: in the project; then a new optional prop of baseui whose default is the old behavior; a changed default of a shared component only when the person asks or it is a bug.
- A project has its own rule ids (a prefix of its own), its own constitution and its own agent instructions. The shared constitution has no rule of a project.
- The tests of a project are `project/<id>/tests/**/*.test.{mjs,jsx}` and run with `npm test`. Its browser checks are in `project.json` and run with `npm run verify`.
- A project is published as its own entry, `baseui-kit/project/<id>` (see `exports` and `files` of `package.json`); a consumer opts into it.

## Adding a project

1. Create `project/<id>/` with a `project.json` (copy the one of an existing project and change the names).
2. Put the pages in `example/` and the entry in `index.jsx`; import baseui with relative paths (`../../../src/...`) or through the package.
3. Run `npm run build`: it compiles the `.jsx` files, writes the import maps of the pages in `importmapPages`, regenerates `project/index.json` and runs the `constitution` script of the project.
4. Run `npm run verify`.
