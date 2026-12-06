// The frame of a new project (`npm run new`): the files every product on baseui starts with, written by the system so that a new product is not a copy of
// its neighbour and does not inherit the choices of another product. What it gives is the part that is the same for any product: the page that loads the
// system, a router by the hash, one page with the states of its data and a scenario (src/scenario.js), a pure core with its test, the theme with nothing in it,
// the audit of its pages. What the product is (its map: the people, the jobs) is asked for before anything is written.
// Pure: `scaffold(options)` answers `{ path: text }`; tools/new.mjs writes it, tests/scaffold.test.js holds it.

export const NEEDS = ['id', 'name', 'about', 'people', 'job'];

/** What is wrong with the options, as texts. */
export function optionProblems(o, taken = []) {
  const out = [];
  if (!/^[a-z][a-z0-9-]{1,30}$/.test(o.id || '')) out.push('the id is lower case letters, digits and dashes (`survey-tool`)');
  if (taken.includes(o.id)) out.push(`a project \`${o.id}\` is there already`);
  for (const k of NEEDS.slice(1)) if (!String(o[k] || '').trim()) out.push(`--${k} is not given`);
  if (o.prefix && !/^[a-z]{2,4}$/.test(o.prefix)) out.push('--prefix is 2 to 4 lower case letters');
  return out;
}

const map = (html, depth) => html.replace(/(["'])(?:\.\.\/)+vendor\//g, `$1${'../'.repeat(depth)}vendor/`);

/**
 * The files of a new project.
 *   id, name          the folder and the name people read
 *   about, people     the map: what the product is, who uses it and what they fear
 *   job               the first job a person does in it (the first flow)
 *   flow              the name of that flow; `lookAt` whom to compare with; `lang` of the pages (`en`); `dense` a tool with dense data (text of 14px)
 *   prefix            the prefix of its classes (the first letters of the id)
 *   importmap         the import map block of a page two folders deep (templates/frame/index.html), from the marker to the marker
 */
export function scaffold({ id, name, about, people, job, flow = 'The first flow', lookAt = 'to be chosen: the products a person would compare it with', lang = 'en', dense = false, prefix, importmap = '' }) {
  const x = prefix || id.replace(/[^a-z]/g, '').slice(0, 2);
  const dir = `project/${id}`;
  const attrs = `document.documentElement.setAttribute('data-theme', 'light');${dense ? " document.documentElement.setAttribute('data-text-base', '14');" : ''}`;
  const page = (depth, title, css, script) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<script>if (!location.pathname.endsWith("/") && !location.pathname.endsWith(".html")) location.replace(location.pathname + "/" + location.search + location.hash);</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<link rel="stylesheet" href="${'../'.repeat(depth)}tokens.css">
<link rel="stylesheet" href="${'../'.repeat(depth)}src/components.css">
${css.map((href) => `<link rel="stylesheet" href="${href}">`).join('\n')}
<script>${attrs}</script>
  ${map(importmap, depth)}
</head>
<body>
<div id="root"></div>
<noscript>JavaScript is required to view this page.</noscript>
<script type="module" src="${script}"></script>
</body>
</html>
`;
  const files = {};
  const put = (path, text) => { files[`${dir}/${path}`] = text; };

  put('project.json', `${JSON.stringify({
    id, name,
    description: `${about[0].toUpperCase()}${about.slice(1)}. Sample data, no server`,
    map: { about, people, lookAt, flows: [{ name: flow, job, files: ['example/home.jsx', 'example/core.js', 'example/data.js'] }] },
    entries: { showcase: 'index.html', example: 'example/index.html' },
    importmapPages: ['index.html', 'example/index.html'],
    crawl: { page: 'example/index.html', routes: ['#/'] },
    tiers: {
      text: ['*.md', '**/*.md'], test: ['tests/**'], check: ['tools/check/*.mjs'],
      shared: ['*.css', 'example/core.js', 'example/data.js', 'example/pages.js', 'example/app.jsx', 'example/example.css'],
      page: ['example/**', 'showcase/**'],
    },
    checks: [{ name: 'constitution', script: 'tools/check/constitution.mjs', cost: 10, touches: ['example/**', 'showcase/**', `${id}.css`, '~/src/constitution/**', '~/tokens.css', '~/src/components.css', '~/src/components/**'] }],
  }, null, 2)}\n`);

  put('README.md', `# ${name}

${about[0].toUpperCase()}${about.slice(1)}. Built on baseui (\`project/README.md\`). Sample data, no server.

- The map (who it is for, the jobs, the files of every flow) is in \`project.json\`; \`AGENTS.md\` is generated from it (\`npm run constitution\`)
- A page is \`example/<page>.jsx\`. What it can look like and what a person does on it is declared in \`example/pages.js\` (\`states\`, \`scenarios\`: \`src/scenario.js\`); \`tests/pages.test.jsx\` renders every state and plays every scenario, and a state is opened in a browser as \`example/#/<route>?state=<id>\`
- The logic of the product is pure, in \`example/core.js\`, with its test in \`tests/core.test.mjs\`: write it and test it before the page that draws it
- The colors of the product are in \`${id}.css\`, and nowhere else; the text is ${dense ? '14px (`data-text-base="14"`)' : '16px, or 14px for a tool with dense data (`data-text-base="14"` on `<html>`)'}
- Before a component, ask the system: \`npm run find -- "<the task>"\`, \`npm run find -- component <Name> [<prop>]\`
`);

  put(`${id}.css`, `/* The theme of ${name}: the one place where its colors are written as values. Set the tokens of the system the product changes (the accent, the brand),
   and the colors of its own under a prefix of its own (--${x}-…). The type scale and the colors of a chart are the ones of the system. Nothing is changed yet. */
`);

  put('index.html', page(2, `${name} · showcase`, [`${id}.css`, 'showcase/showcase.css'], 'showcase/app.js'));
  put('showcase/showcase.css', `.${x}s { max-width: 880px; margin-inline: auto; padding: var(--bui-spacing-10) var(--bui-layout-margin); display: grid; gap: var(--bui-rel-group); color: var(--bui-text-and-icon-primary); font: var(--bui-font-weight-normal) var(--bui-text-base) / var(--bui-text-base--line-height) var(--bui-typography-font-family); }
.${x}s h1 { margin: 0; font: var(--bui-font-weight-bold) var(--bui-header-lg) / var(--bui-header-lg--line-height) var(--bui-typography-headline-font-family, var(--bui-typography-font-family)); }
.${x}s p { margin: 0; max-width: 65ch; font-size: var(--bui-text-xl); line-height: var(--bui-text-xl--line-height); }
.${x}s-swatches { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--bui-rel-tight); }
.${x}s-swatches li { display: flex; align-items: center; gap: var(--bui-rel-item); }
.${x}s-swatches i { width: var(--bui-spacing-10); height: var(--bui-spacing-10); border-radius: var(--bui-radius-lg); border: 1px solid var(--bui-border-primary); }
`);
  put('showcase/app.jsx', `// The showcase of the project: what it changes of baseui. The pages of the product are in example/.
import { createRoot } from 'react-dom/client';
import { Link } from '../../../src/components/Link.jsx';

const TOKENS = ['background-accent', 'background-brand', 'text-and-icon-accent', 'extensions-background-light-accent', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6'];

function Showcase() {
  return (
    <div className="${x}s">
      <h1>${name}</h1>
      <p>The colors of the product over baseui. The product itself is in <Link href="example/">the example</Link></p>
      <ul className="${x}s-swatches">
        {TOKENS.map((token) => <li key={token}><i style={{ background: \`var(--bui-\${token})\` }} /><span>{token}</span></li>)}
      </ul>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Showcase />);
`);

  put('example/index.html', page(3, name, [`../${id}.css`, 'example.css'], 'app.js'));
  put('example/example.css', `/* The pages of ${name}. A gap is a relation (--bui-rel-*), a color a token, a corner a step of the scale: \`npm run lint\` says what to write instead of a value. */
.${x} { min-height: 100vh; background: var(--bui-background-primary); color: var(--bui-text-and-icon-primary); font: var(--bui-font-weight-normal) var(--bui-text-base) / var(--bui-text-base--line-height) var(--bui-typography-font-family); }
.${x}-page { box-sizing: border-box; max-width: 1200px; margin-inline: auto; padding: var(--bui-spacing-10) var(--bui-layout-margin); }
.${x}-title { margin: 0; font: var(--bui-font-weight-bold) var(--bui-header-lg) / var(--bui-header-lg--line-height) var(--bui-typography-headline-font-family, var(--bui-typography-font-family)); }
.${x}-lead { margin: 0; color: var(--bui-text-and-icon-secondary); }
`);
  put('example/data.js', `// The sample data of the product: what a browser starts with. No server.
export const ITEMS = [
  { id: 'a1', name: 'First item', owner: 'Maya Chen', state: 'Open' },
  { id: 'a2', name: 'Second item', owner: 'Leo Fischer', state: 'Open' },
  { id: 'a3', name: 'Third item', owner: 'Nora Haddad', state: 'Closed' },
];
`);
  put('example/core.js', `// The logic of the product, pure: no React, no DOM, so a test of it takes milliseconds (tests/core.test.mjs). A page draws what it answers and decides nothing.

/** The items whose name or owner has the words of the query. */
export function search(items, query) {
  const q = String(query || '').trim().toLowerCase();
  return q ? items.filter((i) => \`\${i.name} \${i.owner}\`.toLowerCase().includes(q)) : items;
}
`);
  put('example/pages.js', `// The pages of the product, as data: the route of each, what it can look like (\`states\`: the page with other props) and what a person does on it
// (\`scenarios\`: steps in the words on the page, with a budget of actions). src/scenario.js is the contract; app.jsx has the component of each id.
// A page that shows data (\`data: true\`) has the states empty and error (and loading, when its data is on its way). A state is opened from outside the page: example/#/<route>?state=<id>.
export const PAGES = [
  {
    id: 'home', route: '', title: 'Items',
    data: true,
    states: { loading: { loading: true }, empty: { items: [] }, error: { error: true } },
    scenarios: [
      { id: 'search-finds', budget: 1, title: 'A search narrows the list', steps: [{ see: 'First item' }, { type: 'leo', into: 'Search items' }, { see: 'Second item' }, { gone: 'First item' }] },
      { id: 'search-finds-nothing', budget: 2, title: 'A search that finds nothing says so and is cleared in one press', steps: [{ type: 'zzzz', into: 'Search items' }, { see: 'Nothing found' }, { click: 'Clear search' }, { gone: 'Nothing found' }] },
    ],
  },
];
export const pageOf = (route) => PAGES.find((p) => p.route === route) || null;
`);
  put('example/home.jsx', `// The first page: a list with a search. Its states are props (example/pages.js), so each can be opened and tested.
import { useState } from '../../../src/react.js';
import { Stack } from '../../../src/components/Layout.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { SearchInput } from '../../../src/components/SearchInput.jsx';
import { Table, proportional } from '../../../src/components/Table.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { search } from './core.js';
import { ITEMS } from './data.js';

const columns = [
  { key: 'name', header: 'Name', width: proportional(2, { minWidth: 160 }) },
  { key: 'owner', header: 'Owner', width: proportional(1, { minWidth: 120 }) },
  { key: 'state', header: 'State', width: proportional(1, { minWidth: 100 }), renderCell: (row) => <Badge variant="secondary" label={row.state} /> },
];

export function Home({ items = ITEMS, loading = false, error = false, onRetry }) {
  const [query, setQuery] = useState('');
  const rows = search(items, query);
  const none = !loading && !error && !items.length;
  const listed = !loading && !error && items.length > 0;
  return (
    <main className="${x}-page">
      <Stack relation="group">
        <Stack relation="pair">
          <h1 className="${x}-title">Items</h1>
          <p className="${x}-lead">Everything the team works on</p>
        </Stack>
        {listed && <SearchInput label="Search items" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} />}
        {error && <Status status="error" title="Items did not load" description="The list could not be reached. Check the connection and try again" actionLabel="Try again" actionVariant="secondary" onAction={onRetry} />}
        {none && <Status title="No items yet" description="Add the first item to see it here" action={<Button variant="primary" label="Add an item" />} />}
        {(loading || listed) && <Table data={rows} columns={columns} caption="Items" loading={loading} emptyState={<Status title="Nothing found" description="Try another name or owner" actionLabel="Clear search" actionVariant="secondary" onAction={() => setQuery('')} />} />}
      </Stack>
    </main>
  );
}
`);
  put('example/app.jsx', `// The app: a router by the hash (#/<route>?state=<id>) over the pages of example/pages.js. A state of a page comes from the address, never from a switch on the page.
import { createRoot } from 'react-dom/client';
import { useEffect, useState } from '../../../src/react.js';
import { ToastProvider } from '../../../src/components/Toast.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { stateProps } from '../../../src/scenario.js';
import { pageOf } from './pages.js';
import { Home } from './home.jsx';

export const COMPONENTS = { home: Home };

const read = () => {
  const [path, query = ''] = location.hash.replace(/^#\\/?/, '').split('?');
  return { route: path.replace(/\\/$/, ''), state: new URLSearchParams(query).get('state') };
};

function App() {
  const [at, setAt] = useState(read);
  useEffect(() => {
    const on = () => setAt(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const page = pageOf(at.route);
  const Page = page && COMPONENTS[page.id];
  useEffect(() => { document.title = page ? \`\${page.title} · ${name}\` : '${name}'; }, [page]);
  return (
    <div className="${x}">
      {Page ? <Page key={\`\${page.id} \${at.state}\`} {...stateProps(page, at.state)} /> : (
        <main className="${x}-page"><Status title="There is no such page" description="The address may be old" action={<a href="#/">Go to the start</a>} /></main>
      )}
    </div>
  );
}

const root = typeof document === 'undefined' ? null : document.getElementById('root');
if (root) createRoot(root).render(<ToastProvider><App /></ToastProvider>);
`);

  put('tests/core.test.mjs', `// The logic of the product (example/core.js).
import { describe, expect, test } from 'vitest';
import { search } from '../example/core.js';
import { ITEMS } from '../example/data.js';

describe('search', () => {
  test('finds by the name and by the owner, whatever the case; an empty query is everything', () => {
    expect(search(ITEMS, 'LEO').map((i) => i.id)).toEqual(['a2']);
    expect(search(ITEMS, 'third').map((i) => i.id)).toEqual(['a3']);
    expect(search(ITEMS, ' ')).toEqual(ITEMS);
  });
});
`);
  put('tests/pages.test.jsx', `// Every page of the product: what it declares is whole, every state renders, every scenario is played to its end (tests/helpers/pages.jsx).
import { testPages } from '../../../tests/helpers/pages.jsx';
import { PAGES } from '../example/pages.js';
import { COMPONENTS } from '../example/app.jsx';

testPages('${id}', PAGES, COMPONENTS);
`);
  put('tools/check/constitution.mjs', `#!/usr/bin/env node
// Runs the constitution audit on the pages of ${name} in a real browser: the showcase, and every page of example/pages.js in every state, on a desktop and a phone.
//
//   node ${dir}/tools/check/constitution.mjs http://localhost:8000 [path …]
import { launch, sweep, report, arg } from '../../../../tools/lib/sweep.mjs';
import { audit, key, known } from '../../../../tools/lib/constitution-audit.mjs';
import { PAGES } from '../../example/pages.js';

const base = arg(2, 'http://localhost:8000');
const ALL = ['${dir}/', ...PAGES.flatMap((p) => [\`${dir}/example/#/\${p.route}\`, ...Object.keys(p.states || {}).map((s) => \`${dir}/example/#/\${p.route}?state=\${s}\`)])];
const paths = process.argv.slice(3).length ? process.argv.slice(3) : ALL;

const browser = await launch().catch((e) => { console.error(e.message); process.exit(2); });
const found = await sweep({ browser, base, paths, widths: [1440, 390], spa: true, audit, key });
await browser.close();
process.exit(report(known(found, new URL('./audit-baseline.json', import.meta.url), { full: process.argv.length <= 3 }), { name: 'Constitution audit', pages: paths.length, clean: 'nothing found', noun: 'finding' }));
`);
  return files;
}
