import { useState } from '../react.js';
import { AutocompleteInput } from '../components/AutocompleteInput.jsx';
import { meta, playground, example } from './_helpers.jsx';

const CITIES = ['Amsterdam', 'Barcelona', 'Berlin', 'Brussels', 'Budapest', 'Copenhagen', 'Dublin', 'Lisbon', 'London', 'Madrid', 'Paris', 'Prague', 'Rome', 'Vienna', 'Warsaw'];
const Col = ({ children }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-spacing-4)', width: 360, maxWidth: '100%' }}>{children}</div>;

export default meta({
  title: 'Components/Autocomplete Input',
  component: AutocompleteInput,
  args: { label: 'City', labelPlacement: 'inside', options: CITIES, mode: 'list', autoHighlight: false, disabled: false },
  argTypes: {
    label: { control: 'text' },
    labelPlacement: { control: 'inline-radio', options: ['inside', 'outside', 'inline', 'none'] },
    placeholder: { control: 'text' },
    mode: { control: 'inline-radio' },
    autoHighlight: { control: 'boolean' },
    status: { control: 'inline-radio', options: ['normal', 'error', 'warning', 'success'], mapping: { normal: undefined }, title: 'state', group: 'State', own: true },
    disabled: { control: 'boolean' },
    options: { control: false },
  },
  decorators: [(Story) => <div style={{ width: 360, minHeight: 260 }}><Story /></div>],
});
export const Playground = playground({ source: '{}' });

export const Modes = example({
  name: 'Modes',
  description: 'The field always keeps the text that is written. `list` only suggests; `both` also fills the field with the highlighted suggestion while the arrow keys move over the list; `inline` fills it and has no list',
  render: () => (
    <Col>
      <AutocompleteInput label="List" options={CITIES} />
      <AutocompleteInput label="Both" options={CITIES} mode="both" />
      <AutocompleteInput label="Inline" options={CITIES} mode="inline" />
    </Col>
  ),
  source: `<AutocompleteInput label="City" options={cities} mode="both" autoHighlight />`,
});

const Remote = () => {
  const [text, setText] = useState('');
  const [found, setFound] = useState([]);
  const [searching, setSearching] = useState(false);
  const search = (q) => {
    setText(q);
    setSearching(true);
    setTimeout(() => { setFound(q ? CITIES.filter((c) => c.toLowerCase().startsWith(q.toLowerCase())) : []); setSearching(false); }, 500);
  };
  return <AutocompleteInput label="City" value={text} onValueChange={search} options={found} filter={null} searching={searching} emptyText="No city starts with this" />;
};
export const RemoteSearch = example({
  name: 'Remote Search',
  description: 'A search that the server does: `filter={null}` shows `options` as they are, and `searching` says that the answer is on its way',
  render: () => <Col><Remote /></Col>,
  source: `<AutocompleteInput value={q} onValueChange={search} options={found} filter={null} searching={loading} />`,
});

export const Objects = example({
  name: 'Objects',
  description: 'A suggestion can be an object: its `value` is the text that fills the field, its `label` is what the list draws, and `details` is a line under it',
  render: () => (
    <Col>
      <AutocompleteInput label="Country" options={[{ value: 'Germany', label: 'Germany', details: 'Berlin' }, { value: 'France', label: 'France', details: 'Paris' }, { value: 'Spain', label: 'Spain', details: 'Madrid' }]} />
    </Col>
  ),
  source: `<AutocompleteInput label="Country" options={[{ value: 'Germany', details: 'Berlin' }]} />`,
});

export const Validation = example({
  name: 'Validation',
  render: () => (
    <Col>
      <AutocompleteInput label="City" options={CITIES} defaultValue="Atlantis" status="warning" caption={{ warning: 'We do not know this city, it will be sent as it is' }} />
    </Col>
  ),
  source: `<AutocompleteInput label="City" status="warning" caption={{ warning: 'We do not know this city' }} />`,
});
export const __namedExportsOrder = ['Playground', 'Modes', 'RemoteSearch', 'Objects', 'Validation'];
