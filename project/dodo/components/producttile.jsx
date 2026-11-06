// The tile of a product on the menu: the picture, the name and the price in a pill. A product with a color of its own (a hero) is a colored card with the picture over it, and a
// product with a mark (a promotion) wears it over the picture. A component of the project: it depends on baseui only (Badge), the example gives it the data.
import { Badge } from '../../../src/components/Badge.jsx';
import { money } from './money.js';

/** `price` is a number; `from` writes "from" before it; `hero` is the color of a colored card; `badge` is the text of the mark. */
export function ProductTile({ name, price, from = false, image, badge, hero, onClick }) {
  return (
    <button type="button" className={`dd-tile${hero ? ' dd-tile--hero' : ''}`} style={hero ? { '--dd-hero': hero } : undefined} onClick={onClick} data-testid="dd-tile">
      {badge && <Badge className="dd-tile__badge" variant="critical-light" shape="full" size="md" label={badge} />}
      <span className="dd-tile__pic">{image ? <img src={image} alt="" loading="lazy" draggable="false" /> : <span className="dd-tile__none" aria-hidden="true">🍕</span>}</span>
      <span className="dd-tile__name">{name}</span>
      {price != null && <span className="dd-tile__price">{from ? 'от ' : ''}{money(price)}</span>}
    </button>
  );
}
