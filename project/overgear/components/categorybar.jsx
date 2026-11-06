// The categories of a game as one row: a toggle for a category that has no kinds, and a toggle with a menu (a chevron at its end) for a category that has them. It is the horizontal
// form of the vertical list of categories of the catalog. A component of the sublibrary: it depends on baseui only (Token, Dropdown, Bleed), the example gives it the items.
import { Token } from '../../../src/components/Token.jsx';
import { Dropdown } from '../../../src/components/Dropdown.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Bleed } from '../../../src/components/Layout.jsx';

/**
 * `items`: [{ id, label, children?: string[] }]; `value`: the id of the current category; `onSelect(id)`: a category (or one of its kinds) is chosen.
 * `start`: something before the first toggle (a back button on a phone). `size`: the size of the toggles (`sm` to fit more of them in one line). `scroll`: on a phone the row scrolls sideways as a whole, to the edges of the screen.
 */
export function CategoryBar({ items, value, onSelect, scroll = false, size = 'md', start, label = 'Categories' }) {
  const row = (
    <ul className="og-catbar" aria-label={label}>
      {start && <li>{start}</li>}
      {items.map((it) => (
        <li key={it.id}>
          {it.children?.length ? (
            <Dropdown
              label={it.label}
              selectable={false}
              size="sm"
              panelClassName="og-catmenu"
              options={it.children.map((c) => ({ value: c, label: c }))}
              onValueChange={() => onSelect(it.id)}
              trigger={<Token size={size} pressed={it.id === value} endIcon={<Icon name="ChevronDown" size={16} />}>{it.label}</Token>}
            />
          ) : (
            <Token size={size} pressed={it.id === value} onClick={() => onSelect(it.id)}>{it.label}</Token>
          )}
        </li>
      ))}
    </ul>
  );
  return <nav aria-label={label}>{scroll ? <Bleed scroll>{row}</Bleed> : row}</nav>;
}
