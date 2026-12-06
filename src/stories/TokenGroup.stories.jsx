import { TokenGroup } from '../components/TokenGroup.jsx';
import { Token } from '../components/Token.jsx';
import { Bleed } from '../components/Layout.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { Heart } from './_ui.jsx';
import { meta, playground, example } from './_helpers.jsx';

const options = [
  { value: 'design', label: 'Design' },
  { value: 'code', label: 'Code' },
  { value: 'research', label: 'Research' },
  { value: 'ops', label: 'Operations', disabled: true },
];
export default meta({
  title: 'Components/TokenGroup',
  component: TokenGroup,
  args: { title: 'Topics', options, multiple: true, wrap: true, defaultValue: ['design'], size: 'md', caption: '', status: 'normal' },
  argTypes: {
    title: { control: 'text' },
    multiple: { control: 'boolean' },
    wrap: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    caption: { control: 'text' },
    status: { control: 'inline-radio', options: ['normal', 'error'], mapping: { normal: undefined }, title: 'state' },
  },
});
const story = (name, text, args, source) => ({ name, args, parameters: { docs: { description: { story: text }, source: { originalSource: source } } } });
export const Playground = playground({ source: '{}' });
export const Single = story(
  'Single',
  'Single selection: `multiple` is off',
  { multiple: false, defaultValue: ['design'] },
  `<TokenGroup options={options} defaultValue={['design']} />`,
);
export const CaptionAndError = story(
  'Caption and Error',
  'A caption, or an error that replaces it',
  { caption: 'Pick the topics you follow', status: 'normal' },
  `<TokenGroup options={options} status="error" caption="Pick at least one topic" />`,
);
export const OneLine = example({
  name: 'One Line',
  description: 'In a `Bleed scroll` the tokens stay in one line, each as wide as its text, and the line scrolls sideways as a whole. Outside of a Bleed, `wrap={false}` keeps the line',
  render: () => (
    <Bleed scroll outset={0} style={{ width: '100%' }}>
      <TokenGroup aria-label="Team" defaultValue={['all']} options={['All', 'Design', 'Engineering', 'Research', 'Operations', 'Marketing', 'Support', 'Finance'].map((x) => ({ value: x.toLowerCase(), label: x }))} />
    </Bleed>
  ),
  source: `<Bleed scroll>\n  <TokenGroup aria-label="Team" defaultValue={['all']} options={teams} />\n</Bleed>`,
});
export const Small = story('Small', 'Size `sm`', { size: 'sm' }, `<TokenGroup size="sm" options={options} />`);
export const WithIcons = story(
  'With Icons',
  'Options with icons',
  { options: options.map((o) => ({ ...o, icon: <Heart /> })) },
  `<TokenGroup options={[{ value: 'a', label: 'A', icon: <Heart /> }]} />`,
);
export const WithAvatars = story(
  'With Avatars',
  'Options with avatars, for example a filter by people',
  { options: ['Maya Chen', 'Leo Fischer', 'Nora Haddad'].map((n) => ({ value: n, label: n, avatar: <Avatar name={n} size="sm" tooltip={false} /> })) },
  `<TokenGroup options={people} />`,
);
export const FreeLayout = example({
  name: 'Free Layout',
  description: 'A free layout through `children`: you control the chips',
  render: () => (
    <TokenGroup title="Tags">
      <Token action actionLabel="Remove design" onAction={() => {}}>
        Design
      </Token>
      <Token action actionLabel="Remove code" onAction={() => {}}>
        Code
      </Token>
      <Token action="press">Add</Token>
    </TokenGroup>
  ),
  source: `<TokenGroup title="Tags"><Token action onAction={remove}>Design</Token></TokenGroup>`,
});
export const __namedExportsOrder = ['Playground', 'Single', 'CaptionAndError', 'OneLine', 'Small', 'WithIcons', 'WithAvatars', 'FreeLayout'];
