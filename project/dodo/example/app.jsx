import { createRoot } from 'react-dom/client';
import { useState } from '../../../src/react.js';
import { ToastProvider } from '../../../src/components/Toast.jsx';
import { StoreProvider } from './store.jsx';
import { useRoute } from './util.js';
import { TopBar, Header, Footer } from './shell.jsx';
import { Home } from './home.jsx';
import { ProductDialog } from './product.jsx';
import { CartDialog, Checkout } from './cart.jsx';

function App() {
  const route = useRoute();
  const [city, setCity] = useState('Санкт-Петербург');
  const [first, second] = route.parts;
  return (
    <div className="dd">
      <TopBar />
      <Header city={city} onCity={setCity} />
      {first === 'checkout' ? <Checkout /> : <Home />}
      {first === 'product' && <ProductDialog key={second} id={second} />}
      <CartDialog />
      <Footer />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<ToastProvider><StoreProvider><App /></StoreProvider></ToastProvider>);
