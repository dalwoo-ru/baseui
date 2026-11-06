// A product opens in a dialog (a sheet on a phone): the picture, the choices of a pizza (the size and the dough), the price, and the button that puts it in the cart.
import { useState } from '../../../src/react.js';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { OptionPicker } from '../components/optionpicker.jsx';
import { money } from '../components/money.js';
import { SIZES, DOUGHS, priceOf, lineOf } from './cart-core.js';
import { PRODUCTS, imageOf } from './menu-data.js';
import { go } from './util.js';
import { useStore } from './store.jsx';

export function ProductDialog({ id }) {
  const product = PRODUCTS.get(id);
  const store = useStore();
  const [size, setSize] = useState('25');
  const [dough, setDough] = useState('traditional');
  if (!product) return null;
  const pizza = product.kind === 'pizza';
  const price = priceOf(product, size);
  const close = () => go('/');
  const add = () => { store.add(lineOf(product, { size, dough })); close(); store.setOpen(true); };
  return (
    <Dialog open onOpenChange={(o) => !o && close()} title={product.name} className="dd-product"
      primaryAction={<Button variant="primary" size="lg" shape="full" width="100%" label={price == null ? 'Нет в наличии' : `В корзину за ${money(price)}`} disabled={price == null} onClick={add} data-testid="dd-add" />}>
      <div className="dd-product__body">
        <div className="dd-product__pic">{product.img ? <img src={imageOf(product.img, 584)} alt="" /> : <span aria-hidden="true">🍕</span>}</div>
        {pizza && (
          <div className="dd-product__opts">
            <OptionPicker label="Размер" options={SIZES} value={size} onValueChange={setSize} />
            <OptionPicker label="Тесто" options={DOUGHS} value={dough} onValueChange={setDough} />
          </div>
        )}
      </div>
    </Dialog>
  );
}
