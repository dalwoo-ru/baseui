// The home page: the stories, the menu with its categories, the quick row, the sections of products, and the banners beside them on a desktop.
import { useState, useEffect, useRef } from '../../../src/react.js';
import { Token } from '../../../src/components/Token.jsx';
import { ProductTile } from '../components/producttile.jsx';
import { money } from '../components/money.js';
import { MENU, QUICK, STORIES, BANNERS, imageOf, bannerOf } from './menu-data.js';
import { go } from './util.js';

const NAV = ['Пиццы', 'Комбо', 'Римские пиццы', 'Закуски', 'Обеды', 'Кофе и чай', 'Напитки', 'Завтраки', 'Десерты', 'Любят дети', 'Соусы', 'Мерч'];

function Stories() {
  return (
    <ul className="dd-stories" aria-label="Stories">
      {STORIES.map((s) => (
        <li key={s.title}><a href="#/" className="dd-story" onClick={(e) => e.preventDefault()}><img src={s.cover} alt={s.title} loading="lazy" /></a></li>
      ))}
    </ul>
  );
}

/** The categories over the menu: a row of toggles that stays under the header; the one whose section is on the screen is pressed. */
function Nav({ active, onPick }) {
  return (
    <nav className="dd-nav" aria-label="Menu">
      <ul>
        {NAV.map((t) => <li key={t}><Token size="md" pressed={active === t} onClick={() => onPick(t)}>{t}</Token></li>)}
      </ul>
    </nav>
  );
}

function Quick() {
  return (
    <ul className="dd-quick" aria-label="Popular">
      {QUICK.map(([name, img, price, from]) => (
        <li key={name} className="dd-quick__item">
          <span className="dd-quick__pic"><img src={imageOf(img, 292)} alt="" loading="lazy" /></span>
          <span className="dd-quick__name">{name}</span>
          <span className="dd-tile__price">{from ? 'от ' : ''}{money(price)}</span>
        </li>
      ))}
    </ul>
  );
}

export function Home() {
  const [active, setActive] = useState(NAV[0]);
  const refs = useRef({});
  // the pressed category follows the section that is under the nav
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (seen) setActive(/** @type {HTMLElement} */ (seen.target).dataset.title);
    }, { rootMargin: '-120px 0px -65% 0px' });
    Object.values(refs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  const pick = (title) => { setActive(title); refs.current[title]?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return (
    <>
      <div className="dd-wrap"><Stories /></div>
      <div className="dd-panel">
        <div className="dd-wrap dd-panel__in">
          <div className="dd-main">
            <Nav active={active} onPick={pick} />
            <Quick />
            {MENU.map((s) => (
              <section key={s.id} className="dd-section" id={s.id} data-title={s.title} ref={(el) => { refs.current[s.title] = el; }}>
                <h2>{s.title}</h2>
                <div className="dd-grid">
                  {s.items.map((p) => (
                    <ProductTile key={p.id} name={p.name} price={p.price} from={p.from} image={imageOf(p.img)} badge={p.badge} hero={p.hero} onClick={() => go(`/product/${p.id}`)} />
                  ))}
                </div>
              </section>
            ))}
          </div>
          <aside className="dd-aside" aria-label="Banners">
            {BANNERS.slice(0, 1).map((b) => (
              <a key={b.title} href="#/" className="dd-banner" onClick={(e) => e.preventDefault()}>
                <strong>{b.title}</strong>
                <span>{b.text}</span>
                <img src={bannerOf(b.img)} alt="" loading="lazy" />
              </a>
            ))}
          </aside>
        </div>
      </div>
    </>
  );
}
