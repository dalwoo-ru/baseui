// The Typography page of the Overgear showcase: the font, its weights, and the scale of the system set in it (without the colors of text).
import { Accordion } from '../../src/components/Accordion.jsx';
import { useTokens, section, Loading } from '../../src/foundations/_kit.jsx';

// the three weights of the family: Regular 400, Mittel 500 (Semi-Bold), Fett 700 (Bold)
const WEIGHTS = [[400, 'Regular'], [500, 'Mittel'], [700, 'Fett']];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 &?!@#%€$ ()[]{}';
const HEADER_SETTING = 'Save your time getting items, currency and skills';
const TEXT_SETTING = 'Good typography makes a page easy to read. Lines are short enough to follow, the leading gives each line room, and the size says what matters. Numbers such as 0123456789 line up, and a long word like internationalization still fits.';

const valueOf = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--bui-${name}`).trim().replace(/\s+/g, ' ');
// the styles are read from tokens.css, not listed here: a style that is added or removed is on the page at once
const labelOf = (name) => { const t = name.replace(/^typography-/, '').replace(/-/g, ' '); return t[0].toUpperCase() + t.slice(1); };

function Style({ token, setting }) {
  const spec = (valueOf(token).match(/^\d+ \d+px \/ \d+px/) || [''])[0];
  return (
    <Accordion
      className="ov-type-row"
      title={
        <span className="ov-type-head">
          <span className="ov-type-sample" style={{ font: `var(--bui-${token})` }}>{labelOf(token)}</span>
          <span className="ov-type-meta"><span className="ov-type-name">{token.replace(/^typography-/, '')}</span><span className="ov-note">{spec}</span></span>
        </span>
      }
    >
      <div className="ov-type-setting" style={{ font: `var(--bui-${token})` }}>
        <p>{setting}</p>
      </div>
      <p className="ov-note">{`var(--bui-${token})`}</p>
    </Accordion>
  );
}

export function Typography() {
  const tokens = section('Typography', useTokens());
  const styles = tokens ? tokens.groups[0].tokens.filter((t) => /^typography-(header|text)-/.test(t.name)).map((t) => t.name) : [];
  return (
    <>
      <section className="ov-section">
        <h3 className="ov-h2">Apfel Grotezk</h3>
        <div className="ov-mode" style={{ background: 'var(--bui-background-primary)' }}>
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
        <div className="ov-type-list">{tokens ? styles.filter((n) => n.startsWith('typography-header-')).map((n) => <Style key={n} token={n} setting={HEADER_SETTING} />) : <Loading />}</div>
      </section>
      <section className="ov-section">
        <h3 className="ov-h2">Text</h3>
        <div className="ov-type-list">{tokens ? styles.filter((n) => n.startsWith('typography-text-')).map((n) => <Style key={n} token={n} setting={TEXT_SETTING} />) : <Loading />}</div>
      </section>
    </>
  );
}
