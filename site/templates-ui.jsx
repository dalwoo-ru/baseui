// Pages of the Templates and Themes sections of the documentation site: the gallery of templates, one template, one theme.
// A template is shown in an iframe (templates/frame/), so its media queries answer to the width of the frame, not of this page.
import { React } from '../src/react.js';
import { Button } from '../src/components/Button.jsx';
import { Chip, ChipGroup } from '../src/base.jsx';
import { Icon } from '../src/icons.jsx';
import { Table, proportional } from '../src/components/Table.jsx';
import { TEMPLATES, TEMPLATES_BY_ID, TEMPLATE_CATEGORIES } from '../src/templates/registry.js';
import { PACKS, packCss, packRows, packTokens } from '../src/themes/packs.js';
import { loadTheme, saveTheme, applyTheme, DEFAULT } from './theme.js';

const { useState, useEffect, useRef, createContext, useContext } = React;

export const AppContext = createContext({ theme: 'light', viewport: 'desktop', setTheme: () => {} });

const frameSrc = (id, theme, pack) => `templates/frame/?t=${id}&theme=${theme}${pack ? `&pack=${pack}` : ''}`;

// names of the components in the registry -> the titles of their pages
const PAGE_TITLE = { Modal: 'Dialog', Select: 'Selector', Autocomplete: 'Typeahead', TextField: 'Text Input', Chip: 'Token', ChipGroup: 'Token Group', RadioGroup: 'Radio', CheckboxGroup: 'Checkbox', CollapsibleGroup: 'Collapsible', Status: 'Status', ClickableCard: 'Clickable Card', Dropdown: 'Dropdown' };
const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** A live frame whose height follows its content. */
function Frame({ id, theme, pack, title, width = '100%', minHeight = 480 }) {
  const [height, setHeight] = useState(minHeight);
  const ref = useRef(null);
  useEffect(() => {
    const on = (e) => {
      if (e.data && e.data.type === 'baseui-frame-height' && e.data.id === id && e.source === ref.current?.contentWindow) setHeight(Math.max(minHeight, e.data.height));
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [id, minHeight]);
  return <iframe ref={ref} className="tpl-frame" title={title} src={frameSrc(id, theme, pack)} style={{ width, height }} />;
}

/** A small, lazy, non-interactive preview of a template at a desktop width. */
function Thumb({ id, theme, title }) {
  const box = useRef(null);
  const [scale, setScale] = useState(0.24);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1280));
    ro.observe(el);
    setScale(el.clientWidth / 1280);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="tpl-thumb" ref={box}>
      <iframe title={`Preview of ${title}`} src={frameSrc(id, theme)} loading="lazy" tabIndex={-1} aria-hidden="true" style={{ transform: `scale(${scale})` }} />
    </div>
  );
}

export function TemplatesGallery({ routeOf, find }) {
  const { theme } = useContext(AppContext);
  const [category, setCategory] = useState('All');
  const shown = TEMPLATES.filter((t) => category === 'All' || t.category === category);
  return (
    <>
      <section className="section" id="templates" data-anchor="Templates">
        <h2>Templates</h2>
        <p className="doc-p">Ready pages built from the components of the system, with mock data. Each one is a starting point: open it, look at the components it uses and copy what you need</p>
        <ChipGroup
          size="sm"
          title="Category"
          value={[category]}
          onValueChange={(v) => v.length && setCategory(v[v.length - 1])}
          options={['All', ...TEMPLATE_CATEGORIES].map((c) => ({ value: c, label: c === 'All' ? `All ${TEMPLATES.length}` : c }))}
        />
        <div className="tpl-grid">
          {shown.map((t) => {
            const page = find(t.id);
            return (
              <a className="tpl-card" key={t.id} href={page ? routeOf(page) : '#/'}>
                <Thumb id={t.id} theme={theme} title={t.title} />
                <span className="tpl-card__meta">
                  <span className="tpl-card__title">{t.title}</span>
                  <span className="tpl-card__cat">{t.category}</span>
                </span>
                <span className="tpl-card__text">{t.description}</span>
              </a>
            );
          })}
        </div>
      </section>
    </>
  );
}

export function TemplatePage({ entry, routeOf, pages }) {
  const { theme, viewport } = useContext(AppContext);
  const t = TEMPLATES_BY_ID[entry.template];
  const link = (name) => {
    const title = PAGE_TITLE[name] || name;
    const page = pages.find((p) => p.section === 'Components' && (p.title === title || kebab(p.title) === kebab(title)));
    return page ? (
      <a key={name} className="tpl-use" href={routeOf(page)}>
        {name}
      </a>
    ) : (
      <span key={name} className="tpl-use">
        {name}
      </span>
    );
  };
  const mobile = viewport === 'mobile';
  return (
    <article className="page page--template">
      <div className="eyebrow">{`Templates · ${t.category}`}</div>
      <h1>{t.title}</h1>
      <p className="prose lead">{t.description}</p>
      <section className="section" id="preview" data-anchor="Preview">
        <div className="tpl-toolbar">
          <span className="tpl-toolbar__hint">{mobile ? 'Mobile width, 390px' : 'Desktop width'}</span>
          <Button variant="secondary" size="sm" href={frameSrc(t.id, theme)} icon={<Icon name="chevronRight" size={20} />}>
            Open in a new tab
          </Button>
        </div>
        <div className={`tpl-stage${mobile ? ' tpl-stage--mobile' : ''}`}>
          <Frame id={t.id} theme={theme} title={`${t.title} template`} width={mobile ? 390 : '100%'} />
        </div>
      </section>
      <section className="section" id="components" data-anchor="Components">
        <h2>Components</h2>
        <p className="doc-p">What this template is made of</p>
        <div className="tpl-uses">{t.uses.map(link)}</div>
      </section>
      <section className="section" id="source" data-anchor="Source">
        <h2>Source</h2>
        <p className="doc-p">
          <code>{`src/templates/${t.category.toLowerCase().replace(/[^a-z]+/g, '-')}.jsx`}</code>
          {', or install it with the shadcn CLI: '}
          <code>{`npx shadcn@latest add https://baseuikit.vercel.app/r/template-${t.id}.json`}</code>
        </p>
      </section>
    </article>
  );
}

/** The page of one theme pack: preview in both modes, a button to use it, the tokens it sets and the CSS. */
export function ThemePage({ entry }) {
  const { theme, setTheme } = useContext(AppContext);
  const pack = PACKS[entry.theme];
  const [active, setActive] = useState(() => loadTheme().pack === entry.theme);
  const [copied, setCopied] = useState(false);
  useEffect(() => setActive(loadTheme().pack === entry.theme), [entry.theme]);
  const use = () => {
    const next = { ...loadTheme(), pack: entry.theme, preset: 'custom' };
    saveTheme(next);
    applyTheme(next);
    setActive(true);
    // a dark-only theme asks for the dark mode of the site
    if (pack.mode === 'dark') setTheme('dark');
  };
  const reset = () => {
    const next = { ...loadTheme(), pack: 'none', preset: 'default' };
    saveTheme({ ...DEFAULT, ...next });
    applyTheme({ ...DEFAULT, ...next });
    setActive(false);
  };
  const css = packCss(entry.theme);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  const rows = packRows(entry.theme);
  const swatch = (v) => <span className="tok-swatch" style={{ width: 20, height: 20, background: v }} aria-hidden="true" />;
  const modes = pack.mode === 'dark' ? ['dark'] : ['light', 'dark'];
  return (
    <article className="page page--template">
      <div className="eyebrow">Themes</div>
      <h1>{pack.title}</h1>
      <p className="prose lead">{pack.description}</p>
      <div className="theme-actions">
        {active ? (
          <Button variant="secondary" onClick={reset}>
            Back to the default theme
          </Button>
        ) : (
          <Button variant="primary" onClick={use}>
            Use this theme
          </Button>
        )}
        <span className="theme-actions__note">{active ? 'This theme is applied to the whole site' : 'It is applied to the whole site and kept on this device'}</span>
      </div>
      <section className="section" id="preview" data-anchor="Preview">
        <h2>Preview</h2>
        <div className="theme-previews">
          {modes.map((m) => (
            <figure key={m} className="theme-preview">
              <Frame id="theme-preview" theme={m} pack={entry.theme} title={`${pack.title}, ${m} mode`} minHeight={640} />
              <figcaption>{m === 'dark' ? 'Dark' : 'Light'}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="section" id="tokens" data-anchor="Tokens">
        <h2>Tokens</h2>
        <p className="doc-p">
          {`What the theme sets in baseui: ${rows.length} color tokens in each mode, the radius scale at ${packTokens(entry.theme).scale}× and the fonts ${pack.fonts.join(' and ')}`}
        </p>
        <Table
          data={rows}
          rowKey="token"
          caption={`${pack.title} tokens`}
          columns={[
            { key: 'token', header: 'Token', width: proportional(3, { minWidth: 220 }), renderCell: (r) => <code>{`--baseui-${r.token}`}</code> },
            { key: 'light', header: 'Light', width: proportional(2, { minWidth: 140 }), renderCell: (r) => <span className="theme-val">{swatch(r.light)}<code className="val">{r.light}</code></span> },
            { key: 'dark', header: 'Dark', width: proportional(2, { minWidth: 140 }), renderCell: (r) => <span className="theme-val">{swatch(r.dark)}<code className="val">{r.dark}</code></span> },
          ]}
        />
      </section>
      <section className="section" id="css" data-anchor="CSS">
        <h2>CSS</h2>
        <p className="doc-p">
          {'Put it in your stylesheet and set '}
          <code>{`data-pack="${entry.theme}"`}</code>
          {' on '}
          <code>{'<html>'}</code>
        </p>
        <div className="code">
          <div className="code-actions">
            <Button variant="secondary" size="xsm" onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
          <pre>
            <code>{css}</code>
          </pre>
        </div>
      </section>
    </article>
  );
}

