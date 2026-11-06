import { useState, useEffect } from '../react.js';
import { Block } from './_kit.jsx';

export default {
  title: 'Foundations/Projects',
  parameters: { docs: { description: { component: 'Products built on baseui: where they live, what a project is, and the rules between a project and the system' } } },
};

/** The projects of the repository (project/index.json, written by `npm run constitution`). */
function useProjects() {
  const [list, setList] = useState(null);
  useEffect(() => {
    fetch(new URL('../../project/index.json', import.meta.url)).then((r) => r.json()).then(setList).catch(() => setList([]));
  }, []);
  return list;
}

const root = new URL('../../', import.meta.url).href;

export function page() {
  const list = useProjects();
  return (
    <>
      <Block title="What a project is">
        <p className="doc-p">
          baseui is the system: tokens, components, rules. A project is a product built on it, with its own components, rules, theme and pages. Every project lives in its own folder, project/&lt;id&gt;, and the system does not know any of them by name: it only reads the file project/&lt;id&gt;/project.json that each project keeps about itself
        </p>
      </Block>
      <Block title="Projects">
        {list === null ? (
          <p className="doc-p">Loading</p>
        ) : list.length === 0 ? (
          <p className="doc-p">There are no projects in this repository yet</p>
        ) : (
          <ul className="doc-p" style={{ display: 'grid', gap: 'var(--bui-spacing-4)', listStyle: 'none', margin: 0, padding: 0 }}>
            {list.map((p) => (
              <li key={p.id}>
                <strong>{p.name}</strong>
                <br />
                {p.description}
                <br />
                {p.entries?.showcase && <a href={`${root}project/${p.id}/${p.entries.showcase}`}>Showcase</a>}
                {p.entries?.showcase && p.entries?.example && ' · '}
                {p.entries?.example && <a href={`${root}project/${p.id}/${p.entries.example}`}>Example</a>}
              </li>
            ))}
          </ul>
        )}
        <p className="doc-p">
          The list of all projects is <a href={`${root}project/`}>project/</a>
        </p>
      </Block>
      <Block title="What is in a project folder">
        <ul className="doc-p">
          <li>project.json: the name, the pages, the checks, the kinds of file for the plan of npm run verify</li>
          <li>README.md, AGENTS.md and CONSTITUTION.md: how to work on the project, and its own rules (a project has its own rule ids, they are never added to the shared constitution)</li>
          <li>components, example, showcase, tests, tools: the code of the project, built on the components and tokens of baseui</li>
        </ul>
      </Block>
      <Block title="The rules between the system and a project">
        <ul className="doc-p">
          <li>A project may import baseui. baseui does not import a project and does not name one outside the folder project/ (tests/boundary.test.js)</li>
          <li>A request about a project is met at the lowest level that does it: in the project, then a new optional prop of baseui, and only then a changed default of a shared component</li>
          <li>The checks, the tests and the types of a project are run by the same npm run verify as the system: the project says in project.json which files make a page and which make a shared part</li>
          <li>A project is published as its own entry, baseui-kit/project/&lt;id&gt;, and a consumer opts into it</li>
        </ul>
      </Block>
    </>
  );
}
