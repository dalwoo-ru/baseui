// The top of the site and its footer: the thin bar with the links, the header with the logo, the city, the cart and the log in, and the footer with the columns.
import { Button } from '../../../src/components/Button.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Dropdown } from '../../../src/components/Dropdown.jsx';
import { money } from '../components/money.js';
import { LOGO } from './menu-data.js';
import { href } from './util.js';
import { useStore } from './store.jsx';

const LINKS = ['Для бизнеса', 'О Додо', 'Акции', 'Додокоины'];
const CITIES = ['Санкт-Петербург', 'Москва', 'Казань', 'Сыктывкар'].map((c) => ({ value: c, label: c }));

export function TopBar() {
  return (
    <div className="dd-topbar">
      <div className="dd-wrap dd-topbar__in">
        <span className="dd-topbar__live"><i aria-hidden="true" />Live</span>
        <nav aria-label="Links">{LINKS.map((l) => <a key={l} href="#/" onClick={(e) => e.preventDefault()}>{l}</a>)}</nav>
        <span className="dd-topbar__lang"><Icon name="Globe01" size={20} />Язык</span>
      </div>
    </div>
  );
}

export function Header({ city, onCity }) {
  const store = useStore();
  return (
    <header className="dd-header">
      <div className="dd-wrap dd-header__in">
        <a className="dd-logo" href={href('/')} aria-label="Додо Пицца">
          <img src={LOGO} alt="" width="52" height="52" />
          <span><b>додо пицца</b><small>1534 пиццерии в 28 странах</small></span>
        </a>
        <Dropdown label="City" options={CITIES} value={city} onValueChange={onCity} selectable={false}
          trigger={<button type="button" className="dd-city"><Icon name="MarkerPin01" size={20} /><span>{city}</span><Icon name="ChevronDown" size={16} /></button>} />
        <div className="dd-header__act">
          <Button variant="primary" size="lg" shape="full" label={store.count ? `${money(store.total)}` : 'Корзина'} icon={<Icon name="ShoppingBag01" size={20} />} endContent={store.count ? <span className="dd-count">{store.count}</span> : undefined} onClick={() => store.setOpen(true)} data-testid="dd-cart-button" />
          <Button variant="secondary" size="lg" shape="full" label="Войти" onClick={() => {}} />
        </div>
      </div>
    </header>
  );
}

/** @type {Array<[string, string[]]>} */
const COLUMNS = [
  ['Додо Пицца', ['О нас', 'Додо-книга', 'Блог "Рабочие будни"', 'Новости']],
  ['Работа', ['Пиццамейкер', 'Курьер', 'Менеджер', 'Все вакансии']],
  ['Партнерам', ['Франшиза', 'Инвестиции', 'Поставщикам', 'Предложить помещение']],
  ['Это интересно', ['Экскурсии и мастер-классы', 'Почему мы готовим без перчаток?']],
];
export function Footer() {
  return (
    <footer className="dd-footer">
      <div className="dd-wrap">
        <div className="dd-footer__cols">
          {COLUMNS.map(([title, links]) => (
            <div key={title} className="dd-footer__col">
              <h3>{title}</h3>
              <ul>{links.map((l) => <li key={l}><a href="#/" onClick={(e) => e.preventDefault()}>{l}</a></li>)}</ul>
            </div>
          ))}
          <div className="dd-footer__col">
            <h3>Контакты</h3>
            <ul><li>8 800 302-00-60</li><li>feedback@dodopizza.com</li></ul>
          </div>
        </div>
        <p className="dd-footer__fine">Sample data for the example of a project of baseui. The menu and the pictures are those of a public site, saved on 2026-11-06</p>
      </div>
    </footer>
  );
}
