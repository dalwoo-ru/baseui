import { Form, FormRow } from '../components/Form.jsx';
import { TextInput } from '../components/TextInput.jsx';
import { Selector } from '../components/Selector.jsx';
import { Button } from '../components/Button.jsx';
import { meta, playground, example } from './_helpers.jsx';

const countries = ['Germany', 'Japan', 'Spain', 'United States'].map((v) => ({ value: v, label: v }));

export default meta({
  title: 'Components/Form',
  component: Form,
  args: { gap: 4 },
  argTypes: { gap: { control: 'inline-radio', options: [3, 4, 5, 6] } },
});
const frame = (children) => <div style={{ width: 480, maxWidth: '100%' }}>{children}</div>;
export const Playground = {
  ...playground({
    source: `<Form>
  <TextInput label="Full name" />
  <TextInput label="Address" />
  <FormRow><TextInput label="City" /><Selector label="Country" options={countries} /></FormRow>
  <FormRow columns={[2, 1]}><TextInput label="Card number" /><TextInput label="CVC" /></FormRow>
  <Button variant="primary" label="Pay now" width="100%" />
</Form>`,
  }),
  render: (args) =>
    frame(
      <Form {...args} as="div">
        <TextInput label="Full name" />
        <TextInput label="Address" />
        <FormRow><TextInput label="City" /><Selector label="Country" options={countries} /></FormRow>
        <FormRow columns={[2, 1]}><TextInput label="Card number" /><TextInput label="CVC" /></FormRow>
        <Button variant="primary" label="Pay now" width="100%" />
      </Form>,
    ),
};
export const OneGap = example({
  name: 'One gap',
  description: 'The distance between two rows and between two columns is the same gap of the form: it cannot differ',
  render: () => frame(<Form as="div"><FormRow><TextInput label="First name" /><TextInput label="Last name" /></FormRow><TextInput label="Email" /></Form>),
  source: `<Form>…</Form>`,
});
