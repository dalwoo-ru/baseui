import { useTokens, section, Loading } from './_kit.jsx';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { AGENT_DEFAULTS } from '../constitution/rules.js';

export default {
  title: 'Foundations/Typography',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true }, docs: { description: { component: 'The sizes of headers and text and the weights' } } },
};

const sizesOf = (all, prefix) => all.filter((t) => t.name.startsWith(prefix) && !t.name.includes('--'));

/** A row of the scale: a sample set in the token, its name and its value. */
function Row({ label, style, name, value, use }) {
  return (
    <div className="type-row">
      <span className="type-head">
        <span className="type-sample" style={style}>{label}</span>
        <span className="type-meta">
          <span className="type-name">{name}</span>
          <span className="type-value">{value}</span>
          {use && <span className="type-value">{use}</span>}
        </span>
      </span>
    </div>
  );
}

function Scale() {
  const tokens = section('Typography', useTokens());
  if (!tokens) return <Loading />;
  const all = tokens.groups[0].tokens;
  const lineOf = (name) => all.find((t) => t.name === `${name}--line-height`)?.value;
  const text = sizesOf(all, 'text-');
  const headers = sizesOf(all, 'header-');
  const weights = all.filter((t) => t.name.startsWith('font-weight-'));
  return (
    <div className="type-page">
      <section className="type-section">
        <h3 className="type-section-title">Headers</h3>
        <p className="doc-p">Sizes only, named as the text sizes are: header-xs is 20px on a 24px line. A header is always bold and in the headline font: text-header-xs font-bold font-heading in Tailwind</p>
        <div className="type-list">
          {headers.map((t) => (
            <Row
              key={t.name}
              label={t.name.replace('header-', '')}
              style={{ fontWeight: 'var(--bui-font-weight-bold)', fontFamily: 'var(--bui-typography-headline-font-family, var(--bui-typography-font-family))', fontSize: `var(--bui-${t.name})`, lineHeight: `var(--bui-${t.name}--line-height)` }}
              name={t.name}
              value={`${t.value} / ${lineOf(t.name)}`}
            />
          ))}
        </div>
      </section>
      <section className="type-section">
        <h3 className="type-section-title">Text</h3>
        <p className="doc-p">Tailwind&apos;s names: text-sm is 14px on a 20px line, font-semibold is 600. A style is a weight and a size: font-semibold text-sm</p>
        <div className="type-list">
          {text.map((t) => (
            <Row key={t.name} label={t.name.replace('text-', '')} style={{ fontSize: `var(--bui-${t.name})`, lineHeight: `var(--bui-${t.name}--line-height)` }} name={t.name} value={`${t.value} / ${lineOf(t.name)}`} />
          ))}
          {weights.map((t) => (
            <Row key={t.name} label={t.name.replace('font-weight-', '')} style={{ fontWeight: `var(--bui-${t.name})` }} name={t.name} value={t.value} />
          ))}
        </div>
      </section>
    </div>
  );
}
export const Scale_ = {
  name: 'Scale',
  render: () => <Scale />,
  parameters: {
    docs: {
      description: { story: 'The sizes of headers and text and the weights, from tokens.css: a style is a weight and a size' },
      source: { originalSource: '<Typography />' },
    },
  },
};
export { Scale_ as Scale };
function Periods() {
  const defaults = AGENT_DEFAULTS.find((d) => d.id === 'punctuation');
  const text = { margin: 0, font: 'var(--bui-font-weight-normal) var(--bui-text-base) / var(--bui-text-base--line-height) var(--bui-typography-font-family)' };
  return (
    <div className="type-page">
      <p className="doc-p">
        The last sentence of any text has no period: in a label, a caption, a hint, a description, a list item, a tooltip, a toast, a paragraph. The periods between sentences stay, and so do a question mark, an exclamation mark and an ellipsis
      </p>
      <div className="usage">
        <div className="usage__col usage__col--do">
          <h3>
            <BuiltinIcon name="success" size={20} aria-hidden="true" /> Do
          </h3>
          <p style={text}>Your plan renews on 1 March. You can cancel at any time</p>
          <p style={text}>Changes saved</p>
          <p style={text}>Delete this file? You cannot undo it</p>
        </div>
        <div className="usage__col usage__col--dont">
          <h3>
            <BuiltinIcon name="error" size={20} aria-hidden="true" /> Don&apos;t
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
  const sample = { margin: 0, font: 'var(--bui-font-weight-normal) var(--bui-text-base) / var(--bui-text-base--line-height) var(--bui-typography-font-family)' };
  const note = { margin: 'var(--bui-spacing-1) 0 0', font: 'var(--bui-font-weight-normal) var(--bui-text-xs) / var(--bui-text-xs--line-height) var(--bui-typography-font-family)', color: 'var(--bui-text-and-icon-secondary)' };
  return (
    <div className="type-page">
      <p className="doc-p">
        The main text, what a person has to read, is set in <code>text-and-icon-primary</code>. <code>text-and-icon-secondary</code> is for supporting text: a caption, a hint, metadata, a timestamp, the helper line under a title. It has less contrast, so a paragraph set in it is harder to read, and when everything is quiet nothing leads. <code>text-and-icon-disabled</code> is only for disabled controls
            </p>
      <div className="usage">
        <div className="usage__col usage__col--do">
          <h3>
            <BuiltinIcon name="success" size={20} aria-hidden="true" /> Do
          </h3>
          <p style={{ ...sample, font: 'var(--bui-font-weight-semibold) var(--bui-text-base) / var(--bui-text-base--line-height) var(--bui-typography-font-family)' }}>Your plan renews on 1 March</p>
          <p style={{ ...sample, color: 'var(--bui-text-and-icon-primary)' }}>You can change or cancel it at any time before then. We will send a receipt to your email after each payment</p>
          <p style={note}>Billed monthly · Visa ending in 4242</p>
        </div>
        <div className="usage__col usage__col--dont">
          <h3>
            <BuiltinIcon name="error" size={20} aria-hidden="true" /> Don&apos;t
          </h3>
          <p style={{ ...sample, font: 'var(--bui-font-weight-semibold) var(--bui-text-base) / var(--bui-text-base--line-height) var(--bui-typography-font-family)', color: 'var(--bui-text-and-icon-secondary)' }}>Your plan renews on 1 March</p>
          <p style={{ ...sample, color: 'var(--bui-text-and-icon-secondary)' }} data-constitution-example="">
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
      source: { originalSource: '<p style={{ color: "var(--bui-text-and-icon-primary)" }}>…</p>' },
    },
  },
};
export { TextColor_ as TextColor };
