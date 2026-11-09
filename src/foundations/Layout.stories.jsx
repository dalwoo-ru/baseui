import { Fragment } from '../react.js';
import { useTokens, section, Block, TokenTable, Loading } from './_kit.jsx';

export default {
  title: 'Foundations/Layout',
  parameters: { docs: { description: { component: 'Page margins, container sizes and breakpoints: the numbers that lay out pages, dialogs and sheets' } } },
};

const frame = (width, margin, label) => (
  <div className="layout-frame" style={{ width }}>
    <div className="layout-frame__inner" style={{ padding: margin }}>
      <div className="layout-frame__content">{label}</div>
    </div>
  </div>
);

export function page() {
  const s = section('Layout', useTokens());
  if (!s) return <Loading />;
  // Non-themed sections are one flat list: the groups are told apart by token name.
  const all = s.groups.flatMap((g) => g.tokens);
  const group = (title) =>
    all.filter((t) => (title === 'Margins' ? /-margin(-|$)/ : title === 'Breakpoints' ? /^breakpoint-/ : /-(height|width|max-width)$/).test(t.name));
  const value = (name) => all.find((t) => t.name === name)?.value;
  return (
    <>
      <Block title="Margins">
        <p className="doc-p">
                  The space between a screen edge and its content. There is a token for every breakpoint (mobile first, as the container padding of Tailwind; xs is below sm),
                  and --bui-layout-margin is the one of the screen now: pages, sheets and dialogs take it, so change the value of a breakpoint, not the places that use it
                </p>
        <div className="layout-frames">
          {frame(220, value('layout-margin-xs'), `Below md ${value('layout-margin-xs')}`)}
          {frame(320, value('layout-margin-md'), `From md ${value('layout-margin-md')}`)}
        </div>
        <TokenTable tokens={group('Margins')} />
      </Block>
      <Block title="Sizes">
        <p className="doc-p">The fixed width of the dialog</p>
        <TokenTable tokens={group('Sizes')} />
      </Block>
      <Block title="Breakpoints">
        <p className="doc-p">
                  The breakpoints are Tailwind's. Below md (767px and less) a Dialog, a SelectInput and an AutocompleteInput become a bottom sheet. Media queries cannot read variables, so these values are written out in the CSS
                </p>
        <TokenTable tokens={group('Breakpoints')} />
      </Block>
    </>
  );
}
export const __namedExportsOrder = [];
