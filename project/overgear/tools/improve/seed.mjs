// The state the pages of this project are crawled in (tools/improve/dead-css.mjs): a buyer who is signed in, with a cart, orders in every status and a wallet.
export default async function seed(page) {
  await page.evaluate(async () => {
    const { seedOrders } = await import('/project/overgear/example/order-seed.js');
    const { WALLET_START } = await import('/project/overgear/example/wallet-core.js');
    const line = (key, title, price) => ({ key, id: 'venomous-abyss-heroic', title, sub: 'Piloted, heroic', price, qty: 1, eta: '3 hours' });
    localStorage.setItem('baseui-overgear', JSON.stringify({
      cart: [line('a', 'Venomous Abyss Heroic', 89), line('b', 'Mythic+ Bundle', 149), { ...line('c', 'Raid pack', 189), qty: 3 }],
      wishlist: [], orders: seedOrders(Date.now()), user: { name: 'Dana', email: 'dana@example.com' }, temp: null, discord: false, pending: null, promo: '', wallet: WALLET_START,
    }));
  });
}
