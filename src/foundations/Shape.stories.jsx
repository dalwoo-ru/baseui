import { Fragment } from '../react.js';
import { useTokens, section, Block, TokenTable, Loading } from './_kit.jsx';

export default {
  title: 'Foundations/Shape',
  parameters: { docs: { description: { component: 'Recommended corner radii, named by pixel value.' } } },
};

export function page() {
  const s = section('Radius', useTokens());
  if (!s) return <Loading />;
  const tokens = s.groups[0].tokens;
  return (
    <>
      <Block title="Radius Scale">
        <div className="shape-grid">
          {tokens.map((t) => (
            <figure key={t.name} className="shape-item">
              <div className="shape-box" style={{ borderRadius: t.value }} />
              <figcaption>
                <code>{t.name.replace('radius-', '')}</code>
                <span>{t.value}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <TokenTable tokens={tokens} />
      </Block>
      <Block title="Concentric Radius">
        <p className="doc-p">Inner radius = outer radius − padding.</p>
        <div className="concentric">
          <div className="concentric-outer">
            <div className="concentric-inner">24 − 8 = 16</div>
          </div>
        </div>
      </Block>
    </>
  );
}
export const __namedExportsOrder = [];
