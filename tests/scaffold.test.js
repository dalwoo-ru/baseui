// The frame of a new project (tools/lib/scaffold.mjs, `npm run new`): it asks for the map, and what it writes is whole: the files of its flow exist,
// its page has the states of its data and scenarios with a budget, and nothing in it is a color, a scale or a class of another product.
import { describe, expect, test } from 'vitest';
import { optionProblems, scaffold } from '../tools/lib/scaffold.mjs';
import { scenarioProblems } from '../src/scenario.js';
import { lintCss, lintJsx } from '../tools/lib/source-lint.mjs';

const o = { id: 'clinic', name: 'Clinic', about: 'a service to book a visit to a doctor', people: 'patients who fear waiting', job: 'pick a doctor and a time' };
const files = scaffold({ ...o, dense: true, importmap: '<!-- importmap:start --><script type="importmap">{"imports":{"react":"../../vendor/react.js"}}</script><!-- importmap:end -->' });
const at = (path) => files[`project/clinic/${path}`];

describe('npm run new', () => {
  test('the map is asked for before anything is written', () => {
    expect(optionProblems({ id: 'clinic' })).toEqual(['--name is not given', '--about is not given', '--people is not given', '--job is not given']);
    expect(optionProblems({ ...o, id: 'Clinic!' }).length).toBe(1);
    expect(optionProblems(o, ['clinic'])).toEqual(['a project `clinic` is there already']);
    expect(optionProblems(o)).toEqual([]);
  });
  test('the project says what it is, and the files of its flow are written', () => {
    const project = JSON.parse(at('project.json'));
    expect(project.map).toMatchObject({ about: o.about, people: o.people });
    for (const flow of project.map.flows) for (const f of flow.files) expect([f, typeof at(f)]).toEqual([f, 'string']);
    expect(typeof at(project.checks[0].script)).toBe('string');
  });
  test('its page has the states of its data and scenarios with a budget', async () => {
    const { PAGES } = await import(`data:text/javascript,${encodeURIComponent(at('example/pages.js'))}`);
    expect(PAGES[0].data).toBe(true);
    for (const p of PAGES) expect(scenarioProblems(p)).toEqual([]);
  });
  test('the pages load the system from their own depth, and a dense product sets the text of 14px', () => {
    expect(at('index.html')).toContain('"../../vendor/react.js"');
    expect(at('example/index.html')).toContain('"../../../vendor/react.js"');
    expect(at('example/index.html')).toContain("setAttribute('data-text-base', '14')");
    expect(files['project/clinic/example/index.html'].includes('data-text-base') && scaffold(o)['project/clinic/example/index.html'].includes('data-text-base')).toBe(false);
  });
  test('what it writes passes the lint: no value by hand, and the theme is empty', () => {
    for (const [path, text] of Object.entries(files)) {
      if (path.endsWith('.css')) expect([path, lintCss(path, text).findings.map((f) => f.id)]).toEqual([path, []]);
      if (path.endsWith('.jsx')) expect([path, lintJsx(path, text).findings.map((f) => f.id)]).toEqual([path, []]);
    }
    expect(at('clinic.css')).not.toMatch(/--[a-z-]+\s*:/);
  });
});
