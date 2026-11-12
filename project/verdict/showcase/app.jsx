// The showcase of the project: what it changes of baseui (the colors), and its components with their states. The pages of the product are in example/.
import { createRoot } from 'react-dom/client';
import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { CapacityBar } from '../components/capacitybar.jsx';
import { BubbleChart } from '../components/bubblechart.jsx';
import { Dots, ShareBar } from '../components/meters.jsx';

const TOKENS = [
  ['background-accent', 'The green: the accent, the plan, the bars'],
  ['background-brand', 'The brand: primary buttons'],
  ['text-and-icon-accent', 'The accent as a text'],
  ['extensions-background-light-accent', 'A hypothesis in the plan, the chips'],
  ['background-secondary', 'A hypothesis row, the ground of a bar'],
];
const ITEMS = [{ id: 'a', name: 'Экспорт в PDF', days: 1 }, { id: 'b', name: 'Контекстные подсказки', days: 2 }];
const POINTS = [
  { id: 'a', name: 'Экспорт в PDF', x: 1, y: 80, r: 0.8, state: 'plan' },
  { id: 'b', name: 'Подсказки', x: 2, y: 45, r: 0.6, state: 'plan' },
  { id: 'c', name: 'Автосохранение', x: 3, y: 95, r: 1 },
  { id: 'd', name: 'Совместное редактирование', x: 10, y: 22, r: 0.25, state: 'compare' },
];

function Showcase() {
  const [capacity, setCapacity] = useState(3);
  return (
    <div className="vds">
      <h1>Verdict</h1>
      <p>A product for teams that decide which hypotheses to test first. The colors it sets over baseui, and its three components. The product itself is in <a href="example/">example/</a></p>
      <section>
        <h2>Colors</h2>
        <ul className="vds-swatches">
          {TOKENS.map(([name, note]) => <li key={name}><i style={{ background: `var(--bui-${name})` }} /><b>{name}</b><span>{note}</span></li>)}
        </ul>
      </section>
      <section>
        <h2>Capacity bar</h2>
        <p>The days of the plan as parts of the week; the free days stay empty, and what does not fit is an overflow</p>
        <div className="vds-demo">
          <CapacityBar capacity={capacity} items={ITEMS} />
          <CapacityBar capacity={2} items={ITEMS} />
          <CapacityBar capacity={3} items={[]} />
          <Button variant="secondary" size="sm" label={`Capacity: ${capacity} days`} onClick={() => setCapacity((c) => (c >= 5 ? 1.5 : c + 0.5))} />
        </div>
      </section>
      <section>
        <h2>Map of the ideas</h2>
        <p>Time across, benefit up, the size of a bubble is the demand. The lit part is what fits the capacity</p>
        <div className="vds-demo"><BubbleChart points={POINTS} capacity={3} onPick={() => {}} /></div>
      </section>
      <section>
        <h2>Meters</h2>
        <div className="vds-demo vds-row"><Dots value={5} /><Dots value={3} /><Dots value={1} /><div style={{ width: 160 }}><ShareBar share={64} /></div></div>
      </section>
    </div>
  );
}

document.documentElement.setAttribute('data-motion', 'enhanced');
createRoot(document.getElementById('root')).render(<Showcase />);
