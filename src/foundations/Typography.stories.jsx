import { useState, useEffect, useCallback, Fragment } from '../react.js';
import { useTokens, section, Loading } from './_kit.jsx';
import { Icon } from '../icons.jsx';
import { AGENT_DEFAULTS } from '../constitution/rules.js';

export default {
  title: 'Foundations/Typography',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true }, docs: { description: { component: 'Type styles for headings and text' } } },
};

const shortValue = (v) => {
  const m = v.match(/^(\d+)\s+(\d+)px\s*\/\s*(\d+)px/);
  return m ? `${m[1]} · ${m[2]}/${m[3]}` : v;
};
function Scale() {
  const tokens = section('Typography', useTokens());
  const [copied, setCopied] = useState('');
  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(''), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  const copy = useCallback((varName) => {
    const text = `var(--${varName})`;
    const fallback = () => {
      const active = document.activeElement,
        area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (active instanceof HTMLElement) active.focus();
      if (ok) setCopied(varName);
    };
    if (navigator.clipboard)
      navigator.clipboard
        .writeText(text)
        .then(() => setCopied(varName))
        .catch(fallback);
    else fallback();
  }, []);
  if (!tokens) return <Loading />;
  const styles = tokens.groups[0].tokens.filter((t) => /^Typography-(Header|Text)-/.test(t.name));
  const groups = [
    ['Headers', styles.filter((t) => t.name.startsWith('Typography-Header-'))],
    ['Text', styles.filter((t) => t.name.startsWith('Typography-Text-'))],
  ];
  return (
    <div className="type-page">
      {groups.map(([title, list]) => (
        <section key={title} className="type-section">
          <h3 className="type-section-title">{title}</h3>
          <div className="type-list">
            {list.map((t) => {
              const varName = `baseui-${t.name}`,
                name = t.name.replace(/^Typography-/, '');
              return (
                <button key={t.name} type="button" className="type-row" title={`var(--${varName}): ${t.value}`} onClick={() => copy(varName)}>
                  <span className="type-sample" style={{ font: `var(--${varName})` }}>
                    {name.replace(/-/g, ' ')}
                  </span>
                  <span className="type-meta">
                    <span className="type-name">{name}</span>
                    <span className={copied === varName ? 'type-value type-copied' : 'type-value'}>{copied === varName ? 'Copied' : shortValue(t.value)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <span className="sr-only" role="status">
        {copied && `Copied var(--${copied})`}
      </span>
    </div>
  );
}
export const Scale_ = {
  name: 'Scale',
  render: () => <Scale />,
  parameters: {
    docs: {
      description: { story: 'Type styles `--baseui-Typography-*` from tokens.css, grouped into headers and text. Clicking a row copies `var(--baseui-…)`' },
      source: { originalSource: '<Typography />' },
    },
  },
};
export { Scale_ as Scale };
function Periods() {
  const defaults = AGENT_DEFAULTS.find((d) => d.id === 'punctuation');
  const text = { margin: 0, font: 'var(--baseui-Typography-Text-16-Regular)' };
  return (
    <div className="type-page">
      <p className="doc-p">
        The last sentence of any text has no period: in a label, a caption, a hint, a description, a list item, a tooltip, a toast, a paragraph. The periods between sentences stay, and so do a question mark, an exclamation mark and an ellipsis
      </p>
      <div className="usage">
        <div className="usage__col usage__col--do">
          <h3>
            <Icon name="success" size={20} aria-hidden="true" /> Do
          </h3>
          <p style={text}>Your plan renews on 1 March. You can cancel at any time</p>
          <p style={text}>Changes saved</p>
          <p style={text}>Delete this file? You cannot undo it</p>
        </div>
        <div className="usage__col usage__col--dont">
          <h3>
            <Icon name="error" size={20} aria-hidden="true" /> Don&apos;t
          </h3>
          <p style={text} data-constitution-example="">
            Your plan renews on 1 March. You can cancel at any time.
          </p>
          <p style={text} data-constitution-example="">
            Changes saved.
          </p>
          <p style={text} data-constitution-example="">
            Delete this file? You cannot undo it.
          </p>
        </div>
      </div>
      {defaults.text.map((t) => (
        <p key={t} className="doc-p">
          {t}
        </p>
      ))}
    </div>
  );
}
export const Periods_ = {
  name: 'Final Period',
  render: () => <Periods />,
  parameters: {
    docs: {
      description: { story: 'The last sentence of a text has no period' },
      source: { originalSource: '<p>Changes saved</p>' },
    },
  },
};
export { Periods_ as Periods };
export const __namedExportsOrder = ['Scale', 'TextColor', 'Periods'];

function TextColor() {
  const defaults = AGENT_DEFAULTS.find((d) => d.id === 'typography');
  const sample = { margin: 0, font: 'var(--baseui-Typography-Text-16-Regular)' };
  const note = { margin: 'var(--baseui-spacing-1) 0 0', font: 'var(--baseui-Typography-Text-12-Regular)', color: 'var(--baseui-Text-and-Icon-Secondary)' };
  return (
    <div className="type-page">
      <p className="doc-p">
        The main text, what a person has to read, is set in <code>Text-and-Icon-Primary</code>. <code>Text-and-Icon-Secondary</code> is for supporting text: a caption, a hint, metadata, a timestamp, the helper line under a title. It has less contrast, so a paragraph set in it is harder to read, and when everything is quiet nothing leads. <code>Text-and-Icon-Disabled</code> is only for disabled controls
            </p>
      <div className="usage">
        <div className="usage__col usage__col--do">
          <h3>
            <Icon name="success" size={20} aria-hidden="true" /> Do
          </h3>
          <p style={{ ...sample, font: 'var(--baseui-Typography-Text-16-Semi-Bold)' }}>Your plan renews on 1 March</p>
          <p style={{ ...sample, color: 'var(--baseui-Text-and-Icon-Primary)' }}>You can change or cancel it at any time before then. We will send a receipt to your email after each payment</p>
          <p style={note}>Billed monthly · Visa ending in 4242</p>
        </div>
        <div className="usage__col usage__col--dont">
          <h3>
            <Icon name="error" size={20} aria-hidden="true" /> Don&apos;t
          </h3>
          <p style={{ ...sample, font: 'var(--baseui-Typography-Text-16-Semi-Bold)', color: 'var(--baseui-Text-and-Icon-Secondary)' }}>Your plan renews on 1 March</p>
          <p style={{ ...sample, color: 'var(--baseui-Text-and-Icon-Secondary)' }} data-constitution-example="">
                      You can change or cancel it at any time before then. We will send a receipt to your email after each payment
                    </p>
          <p style={note}>Billed monthly · Visa ending in 4242</p>
        </div>
      </div>
      {defaults.text.map((t) => (
        <p key={t} className="doc-p">
          {t}
        </p>
      ))}
    </div>
  );
}
export const TextColor_ = {
  name: 'Text Color',
  render: () => <TextColor />,
  parameters: {
    docs: {
      description: { story: 'Primary for the main text, Secondary only for supporting text' },
      source: { originalSource: '<p style={{ color: "var(--baseui-Text-and-Icon-Primary)" }}>…</p>' },
    },
  },
};
export { TextColor_ as TextColor };
