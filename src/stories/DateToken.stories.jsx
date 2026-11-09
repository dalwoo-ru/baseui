import { DateInput } from '../components/Calendar.jsx';
import { meta, playground, example } from './_helpers.jsx';

const inDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const Row = ({ children }) => <div style={{ display: 'flex', gap: 'var(--bui-spacing-3)', alignItems: 'flex-start', flexWrap: 'wrap', minHeight: 440 }}>{children}</div>;
export default meta({
  title: 'Components/Date Token',
  component: DateInput,
  args: { label: 'Date', appearance: 'token', size: 'sm' },
  argTypes: { label: { control: 'text' }, size: { control: 'inline-radio', options: ['md', 'sm'] } },
  description: 'The date field as a token: a chip with the date (or its label) and a chevron that opens the calendar. It is the Date Input with `appearance="token"`; it is selected once a date is chosen, for a filter bar next to the tokens.',
  render: (args) => <Row><DateInput {...args} /></Row>,
});
export const Playground = playground({ source: `<DateInput appearance="token" label="Date" />` });
export const Filters = example({
  name: 'In a filter bar',
  render: () => (
    <Row>
      <DateInput appearance="token" label="Date" size="sm" />
      <DateInput appearance="token" label="Check-in" size="sm" defaultValue={inDays(2)} />
      <DateInput appearance="token" label="Stay" mode="range" size="sm" />
    </Row>
  ),
  source: `<DateInput appearance="token" label="Check-in" defaultValue={date} />`,
});
export const __namedExportsOrder = ['Playground', 'Filters'];
