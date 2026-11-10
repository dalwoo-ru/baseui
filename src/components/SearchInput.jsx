import { TextInput } from './TextInput.jsx';
import { Icon } from './Icon.jsx';
import { describe } from '../doc.js';

/**
 * A search field, always the same one: the Text Input with no visible label (its `label`, "Search" by default, is the accessible name of the field), a placeholder (the label by default),
 * the search icon of the library and a clear button. It is a Text Input of `type="search"`, so it takes its props and the ref of its input.
 */
export function SearchInput({ label = 'Search', placeholder, actionLabel = 'Clear search', startIcon, ...rest }) {
  return (
    <TextInput
      {...rest}
      type="search"
      label={label}
      labelPlacement="none"
      placeholder={placeholder ?? (typeof label === 'string' ? label : undefined)}
      startIcon={startIcon ?? <Icon name="SearchSm" size={24} />}
      actionLabel={actionLabel}
    />
  );
}
describe(SearchInput, 'A search field, always the same one: a Text Input with no visible label, a placeholder, the search icon and a clear button. Use it for every search', {
  label: ['string', "'Search'", 'The accessible name of the field (it is not drawn); also the placeholder when there is none'],
  placeholder: ['string', null, 'The hint of what can be found ("Search games, offers and sellers"); by default the label'],
  actionLabel: ['string', "'Clear search'", 'The accessible name of the clear button'],
  startIcon: ['ReactNode', null, 'Another icon at the start; by default the search icon at 24px'],
  size: ["'sm' | 'md'", "'md'", 'Size: md is 56px with 16px text, sm is 48px with 14px text'],
  textSize: ['14 | 16', null, 'The text size in px, apart from the height'],
  variant: ["'standard' | 'ghost'", "'standard'", 'Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar)'],
  value: ['string', null, 'Value (controlled)'],
  defaultValue: ['string', null, 'Initial value (uncontrolled)'],
  onChange: ['(event) => void', null, 'Called on every change'],
  onClear: ['() => void', null, 'Called after the field is cleared with the × button'],
  loading: ['boolean', 'false', 'Loading state: a skeleton instead of the content, input is blocked'],
  disabled: ['boolean', 'false', 'Disabled state'],
  className: ['string', null, 'Extra class on the outer wrapper (merged)'],
  ref: ['Ref<HTMLInputElement>', null, 'Ref to the input element itself'],
});
