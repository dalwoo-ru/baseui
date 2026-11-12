// The showcase of the project: what it changes of baseui (the colors and the islands). The pages of the product are in example/.
import { createRoot } from 'react-dom/client';

const TOKENS = [
  ['background-accent', 'Primary buttons, the selected topic, the notifier counters'],
  ['background-brand', 'The brand'],
  ['text-and-icon-accent', 'The accent as a text'],
  ['extensions-background-light-accent', 'Soft fills'],
  ['background-secondary', 'The grey page and the grounds of the controls'],
];

function Showcase() {
  return (
    <div className="vds">
      <h1>Verdict</h1>
      <p>A product for teams that collect the requests of people, turn them into hypotheses and decide what to do with each. The colors it sets over baseui. The product itself is in <a href="example/">example/</a></p>
      <section>
        <h2>Colors</h2>
        <ul className="vds-swatches">
          {TOKENS.map(([name, note]) => <li key={name}><i style={{ background: `var(--bui-${name})` }} /><b>{name}</b><span>{note}</span></li>)}
        </ul>
      </section>
    </div>
  );
}

document.documentElement.setAttribute('data-motion', 'enhanced');
createRoot(document.getElementById('root')).render(<Showcase />);
