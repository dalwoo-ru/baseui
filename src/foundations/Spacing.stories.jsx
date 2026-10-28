import { Fragment } from '../react.js';
import { useTokens, section, Block, TokenTable, Loading } from './_kit.jsx';

export default {
  title: 'Foundations/Spacing',
  parameters: { docs: { description: { component: 'Recommended spacing values for padding, gap and margin, named by pixel value.' } } },
};

export function page() {
  const s = section('Spacing', useTokens());
  if (!s) return <Loading />;
  const tokens = s.groups[0].tokens;
  return (
    <>
      <Block title="Scale">
        <div className="space-list">
          {tokens.map((t) => (
            <div key={t.name} className="space-row">
              <code>{`--baseui-${t.name}`}</code>
              <span className="space-bar-wrap">
                <span className="tok-bar" style={{ width: t.value === '0' ? 1 : t.value }} />
              </span>
              <span className="val">{t.value}</span>
            </div>
          ))}
        </div>
        <TokenTable tokens={tokens} />
      </Block>
    </>
  );
}
export const __namedExportsOrder = [];
