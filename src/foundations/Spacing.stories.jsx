import { Fragment } from '../react.js';
import { useTokens, section, Block, TokenTable, Loading } from './_kit.jsx';

// 16px is 4 gaps
const gapsOf = (value) => (value === '0' ? '0 gap' : `${parseFloat(value) / 4} gap${parseFloat(value) === 4 ? '' : 's'}`);

export default {
  title: 'Foundations/Spacing',
  parameters: { docs: { description: { component: 'Spacing for padding, gap and margin. The unit is 1 gap = 4px; a token is named by its number of gaps, so spacing-1 is 4px, spacing-4 is 16px and spacing-0-5 is half a gap, 2px.' } } },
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
              <span className="val">{gapsOf(t.value)}</span>
            </div>
          ))}
        </div>
        <TokenTable tokens={tokens} />
      </Block>
    </>
  );
}
export const __namedExportsOrder = [];
