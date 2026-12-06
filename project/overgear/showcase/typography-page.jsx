// The Typography page of the Overgear showcase: the font, its weights, and the scale of the system set in it (without the colors of text).
import { useTokens, section, Loading } from '../../../src/foundations/_kit.jsx';

// the three weights of the family: Regular 400, Mittel 500 (Semi-Bold), Fett 700 (Bold)
const WEIGHTS = [[400, 'Regular'], [500, 'Mittel'], [700, 'Fett']];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 &?!@#%€$ ()[]{}';
const HEADER_SETTING = 'Save your time getting items, currency and skills';
const TEXT_SENTENCE = 'Save your time getting items, currency and skills';

const sizesOf = (all, prefix) => all.filter((t) => t.name.startsWith(prefix) && !t.name.includes('--'));

/** A row of the scale: a sample in the token, its name and its value. The sizes are read from tokens.css, not listed here. */
function Row({ label, style, name, value }) {
  return (
    <div className="ov-type-row">
      <span className="ov-type-head">
        <span className="ov-type-sample" style={style}>{label}</span>
        <span className="ov-type-meta"><span className="ov-type-name">{name}</span><span className="ov-note">{value}</span></span>
      </span>
    </div>
  );
}

export function Typography() {
  const tokens = section('Typography', useTokens());
  const all = tokens ? tokens.groups[0].tokens : null;
  const lineOf = (name) => all.find((t) => t.name === `${name}--line-height`)?.value;
  return (
    <>
      <section className="ov-section">
        <h3 className="ov-h2">Apfel Grotezk</h3>
        {/* a specimen of the type, not a screen: the audit does not read its sizes as the hierarchy of a page */}
        <div className="ov-mode" data-constitution-example="" style={{ background: 'var(--bui-background-primary)' }}>
          <p className="ov-type-big" aria-label="Aa">Aa</p>
          <p className="ov-type-alphabet">{ALPHABET}</p>
          <div className="ov-type-weights">
            {WEIGHTS.map(([w, name]) => (
              <div key={w} className="ov-type-weight">
                <span style={{ fontWeight: w, fontSize: 32, lineHeight: '36px' }}>Gold, boosts and leveling</span>
                <span className="ov-note">{`${w}: ${name}`}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="ov-section">
        <h3 className="ov-h2">Headers</h3>
        <div className="ov-type-list" data-constitution-example="">
          {all ? sizesOf(all, 'header-').map((t) => (
            <Row key={t.name} label={HEADER_SETTING} name={t.name} value={`${t.value} / ${lineOf(t.name)}`}
              style={{ fontWeight: 'var(--bui-font-weight-bold)', fontFamily: 'var(--bui-typography-headline-font-family, var(--bui-typography-font-family))', fontSize: `var(--bui-${t.name})`, lineHeight: `var(--bui-${t.name}--line-height)` }} />
          )) : <Loading />}
        </div>
      </section>
      <section className="ov-section">
        <h3 className="ov-h2">Text</h3>
        <div className="ov-type-list" data-constitution-example="">
          {all ? sizesOf(all, 'text-').map((t) => (
            <Row key={t.name} label={TEXT_SENTENCE} name={t.name} value={`${t.value} / ${lineOf(t.name)}`} style={{ fontSize: `var(--bui-${t.name})`, lineHeight: `var(--bui-${t.name}--line-height)` }} />
          )) : null}
          {all ? all.filter((t) => t.name.startsWith('font-weight-')).map((t) => (
            <Row key={t.name} label={TEXT_SENTENCE} name={t.name} value={t.value} style={{ fontWeight: `var(--bui-${t.name})` }} />
          )) : null}
        </div>
      </section>
    </>
  );
}
