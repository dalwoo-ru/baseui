import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { cx } from '../react.js';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { describe } from '../doc.js';

const ONE = 'section';

/**
 * Sections that expand and collapse, on the Base UI Accordion: arrows, Home and End move between the headers, a closed section is hidden (and found by the search of the page).
 * Each section is an island on the secondary background with its content inside it; a set of them is islands 8px apart, with no dividers.
 * With `items` it is a set; with `title` and `children` it is one section (`open`, `defaultOpen` and `onOpenChange` are for it).
 */
export function Accordion({ items, title, children, headingLevel = 3, multiple = false, value, defaultValue, onValueChange, open, defaultOpen, onOpenChange, disabled = false, className, ...rest }) {
  const list = items || [{ value: ONE, title, content: children, disabled }];
  const one = !items;
  // a single section keeps the open state as a boolean; a set keeps the values of the open sections
  const controlled = one ? (open === undefined ? undefined : open ? [ONE] : []) : value;
  const initial = one ? (defaultOpen ? [ONE] : []) : defaultValue ?? [];
  const change = (next, details) => (one ? onOpenChange?.(next.includes(ONE), details) : onValueChange?.(next, details));
  return (
    <BaseAccordion.Root
      data-slot="accordion"
      className={cx('bui-accordion', className)}
      multiple={multiple}
      value={controlled}
      defaultValue={controlled === undefined ? initial : undefined}
      onValueChange={change}
      {...rest}
    >
      {list.map((it) => (
        <BaseAccordion.Item key={it.value} value={it.value} disabled={it.disabled} data-slot="accordion-item" className="bui-accordion__item">
          <BaseAccordion.Header render={createHeading(headingLevel)} data-slot="accordion-header" className="bui-accordion__header">
            <BaseAccordion.Trigger data-slot="accordion-trigger" className="bui-accordion__trigger">
              <span>{it.title}</span>
              <BuiltinIcon name="chevronDown" size={20} data-slot="accordion-chevron" className="bui-accordion__chevron" />
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel data-slot="accordion-panel" className="bui-accordion__panel">
            <div data-slot="accordion-inner" className="bui-accordion__inner">{it.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}

// the header of a section is a heading of the level the page needs (rule A9: no level is skipped)
const createHeading = (level) => {
  const Tag = `h${level}`;
  return <Tag />;
};

describe(Accordion, 'Sections that expand and collapse, one open at a time or several: each is an island on the secondary background with its content inside it (a set of them is islands 8px apart, no dividers)', {
  items: ['Array<{ value: string; title: ReactNode; content: ReactNode; disabled?: boolean }>', null, 'The sections of a set; without it the component is one section made of `title` and `children`'],
  title: ['ReactNode', null, 'The header of a single section'],
  children: ['ReactNode', null, 'The content of a single section'],
  headingLevel: ['2 | 3 | 4 | 5 | 6', '3', 'The level of the heading of every section: one below the heading of the page or of the section it belongs to (rule A9: no level is skipped)'],
  multiple: ['boolean', 'false', 'Allow several open sections'],
  value: ['string[]', null, 'The open sections of a set (controlled)'],
  defaultValue: ['string[]', '[]', 'The sections of a set that are open at first'],
  onValueChange: ['(value: string[], details: { reason: string; event?: Event }) => void', null, 'Called when the open sections of a set change'],
  open: ['boolean', null, 'Open state of a single section (controlled)'],
  defaultOpen: ['boolean', 'false', 'A single section that is open at first'],
  onOpenChange: ['(open: boolean, details: { reason: string; event?: Event }) => void', null, 'Called when a single section opens or closes'],
  disabled: ['boolean', 'false', 'Prevent a single section from toggling'],
});
