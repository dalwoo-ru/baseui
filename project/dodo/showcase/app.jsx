// The showcase of the project: what it changes of baseui (the colors), and its components with their states. The pages of the site are in example/.
import { createRoot } from 'react-dom/client';
import { useState } from '../../../src/react.js';
import { Tabs } from '../../../src/components/Tabs.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { ProductTile } from '../components/producttile.jsx';
import { OptionPicker } from '../components/optionpicker.jsx';
import { SIZES, DOUGHS } from '../example/cart-core.js';
import { imageOf } from '../example/menu-data.js';

const TOKENS = [
  ['background-accent', 'The orange: the accent'],
  ['background-brand', 'The brand: primary buttons'],
  ['text-and-icon-accent', 'The orange as a text'],
  ['background-primary', 'The page of the panel'],
  ['background-secondary', 'The ground behind it, the pills'],
  ['background-tertiary', 'A pill on a hover'],
];

function Colors() {
  return (
    <section className="dds-section">
      <h2>Colors</h2>
      <p>The tokens of baseui that the project sets in dodo.css. Everything else is the light theme of baseui</p>
      <ul className="dds-swatches">
        {TOKENS.map(([name, note]) => (
          <li key={name}><i style={{ background: `var(--bui-${name})` }} /><b>{name}</b><span>{note}</span></li>
        ))}
      </ul>
    </section>
  );
}

function Components() {
  const [size, setSize] = useState('25');
  const [dough, setDough] = useState('traditional');
  return (
    <>
      <section className="dds-section">
        <h2>Product tile</h2>
        <p>The picture, the name and the price in a pill. A colored card and a mark are variants of the same tile</p>
        <div className="dds-row">
          <div className="dds-cell"><ProductTile name="Пепперони" price={339} from image={imageOf('019f7512e8dd78cc86ec195c3d3525f6')} /></div>
          <div className="dds-cell"><ProductTile name="Пицца Том ям" price={369} from hero="#0050a5" image={imageOf('019f803ffb717458a586973216d9fa12')} /></div>
          <div className="dds-cell"><ProductTile name="Сырная" price={269} from badge="суперцена" image={imageOf('01a152dd6b19755ea47a28134d964209')} /></div>
          <div className="dds-cell"><ProductTile name="Без картинки" price={129} /></div>
        </div>
      </section>
      <section className="dds-section">
        <h2>Option picker</h2>
        <p>The size and the dough of a pizza</p>
        <div className="dds-narrow">
          <OptionPicker label="Размер" options={SIZES} value={size} onValueChange={setSize} />
          <OptionPicker label="Тесто" options={DOUGHS} value={dough} onValueChange={setDough} />
        </div>
      </section>
      <section className="dds-section">
        <h2>Buttons</h2>
        <div className="dds-row">
          <Button variant="primary" size="lg" shape="full" label="Корзина" />
          <Button variant="secondary" size="lg" shape="full" label="Войти" />
          <Button variant="ghost" size="lg" shape="full" label="В меню" />
        </div>
      </section>
    </>
  );
}

function App() {
  const [tab, setTab] = useState('components');
  return (
    <main className="dds">
      <header>
        <p className="dds-eyebrow">Project</p>
        <h1>Dodo</h1>
        <p>A pizza delivery site on top of baseui, built from a saved copy of a public site. The menu is sample data and the pictures are linked from the CDN of that site</p>
        <p className="dds-links"><a href="example/">Open the example</a> · <a href="../">All projects</a></p>
      </header>
      <Tabs label="Showcase pages" value={tab} onValueChange={setTab} items={[{ value: 'components', label: 'Components' }, { value: 'colors', label: 'Colors' }]}>
        {(id) => (id === 'colors' ? <Colors /> : <Components />)}
      </Tabs>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
