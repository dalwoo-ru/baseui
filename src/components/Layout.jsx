import { cx } from '../react.js';
import { describe } from '../doc.js';

// a step of the spacing scale in gaps (1 gap = 4px): 4 is 16px
const sp = (n) => (n === undefined ? undefined : `var(--baseui-spacing-${n})`);
const ALIGN = { start: 'flex-start', end: 'flex-end', center: 'center', stretch: 'stretch', baseline: 'baseline' };
const JUSTIFY = { start: 'flex-start', end: 'flex-end', center: 'center', between: 'space-between', around: 'space-around' };

export function Stack({ direction = 'column', gap = 4, align, justify, wrap = false, as = 'div', className, style, children, ...rest }) {
  const Tag = as;
  return (
    <Tag
      data-slot="stack"
      className={cx('bui-stack', className)}
      style={{
        flexDirection: direction,
        gap: sp(gap),
        alignItems: ALIGN[align],
        justifyContent: JUSTIFY[justify],
        flexWrap: wrap ? 'wrap' : undefined,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
export const HStack = (props) => <Stack direction="row" align="center" {...props} />;
export const VStack = (props) => <Stack direction="column" {...props} />;

export function Center({ as = 'div', className, children, ...rest }) {
  const Tag = as;
  return (
    <Tag data-slot="center" className={cx('bui-center', className)} {...rest}>
      {children}
    </Tag>
  );
}

export function Grid({ columns = 2, gap = 4, as = 'div', className, style, children, ...rest }) {
  const template = typeof columns === 'number' ? `repeat(${columns}, minmax(0, 1fr))` : columns;
  const Tag = as;
  return (
    <Tag data-slot="grid" className={cx('bui-grid', className)} style={{ gridTemplateColumns: template, gap: sp(gap), ...style }} {...rest}>
      {children}
    </Tag>
  );
}

export function Section({ as = 'section', padding = 6, maxWidth, className, style, children, ...rest }) {
  const Tag = as;
  return (
    <Tag data-slot="section" className={cx('bui-section', className)} style={{ padding: sp(padding), maxWidth, ...style }} {...rest}>
      {children}
    </Tag>
  );
}

describe(Stack, 'A flex container with a consistent gap.', {
  direction: ["'row' | 'column'", "'column'", 'Main axis'],
  gap: ['number', '4', 'Gap in gaps (1 gap = 4px), a step of the spacing scale: 4 is 16px'],
  align: ["'start' | 'center' | 'end' | 'stretch' | 'baseline'", null, 'Cross-axis alignment'],
  justify: ["'start' | 'center' | 'end' | 'between' | 'around'", null, 'Main-axis distribution'],
  wrap: ['boolean', 'false', 'Allow items to wrap'],
  as: ['ElementType', "'div'", 'HTML tag'],
});
describe(HStack, 'A horizontal Stack.', { gap: ['number', '4', 'Gap in gaps (1 gap = 4px), a step of the spacing scale.'] });
describe(VStack, 'A vertical Stack.', { gap: ['number', '4', 'Gap in gaps (1 gap = 4px), a step of the spacing scale.'] });
describe(Center, 'Centers its content.', { as: ['ElementType', "'div'", 'HTML tag.'] });
describe(Grid, 'A CSS grid with equal columns.', {
  columns: ['number | string', '2', 'Number of columns or a template string'],
  gap: ['number', '4', 'Gap in gaps (1 gap = 4px), a step of the spacing scale: 4 is 16px'],
});
describe(Section, 'A padded block with an optional maximum width.', {
  padding: ['number', '6', 'Padding in gaps (1 gap = 4px), a step of the spacing scale: 6 is 24px'],
  maxWidth: ['number | string', null, 'Maximum width'],
});
