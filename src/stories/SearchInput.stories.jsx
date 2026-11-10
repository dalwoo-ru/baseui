import { SearchInput } from '../components/SearchInput.jsx';
import { meta, playground, example } from './_helpers.jsx';

const Col = ({ children }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)', maxWidth: 360 }}>{children}</div>;
export default meta({
  title: 'Components/Search Input',
  component: SearchInput,
  args: { placeholder: 'Search games, offers and sellers', variant: 'standard', size: 'md', disabled: false, loading: false },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    variant: { control: 'inline-radio', options: ['standard', 'ghost'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
  render: (args) => <div style={{ maxWidth: 360 }}><SearchInput {...args} /></div>,
});
export const Playground = playground({ source: '{}' });
export const Sizes = example({
  name: 'Sizes',
  render: () => (
    <Col>
      <SearchInput />
      <SearchInput size="sm" />
    </Col>
  ),
  source: `<SearchInput />
<SearchInput size="sm" />`,
});
export const Placeholder = example({
  name: 'Placeholder',
  description: 'It has no visible label, so its placeholder is its only hint (the label, "Search" by default, is the accessible name and the placeholder when there is none). Say what can be found.',
  render: () => (
    <Col>
      <SearchInput />
      <SearchInput placeholder="Search games, offers and sellers" />
      <SearchInput label="Search people" defaultValue="Amelia" />
    </Col>
  ),
  source: `<SearchInput placeholder="Search games, offers and sellers" />`,
});
export const __namedExportsOrder = ['Playground', 'Sizes', 'Placeholder'];
