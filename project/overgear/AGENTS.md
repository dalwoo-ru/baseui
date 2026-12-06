# Instructions for Overgear

## The map

- **What:** a marketplace of game services: boosting, raids, leveling, gold and coaching, done by verified players for World of Warcraft, Diablo and other games
- **Who:** players who pay for a result in a game they care about and fear being cheated, banned or kept waiting; they compare price, time and trust
- **Business:** orders of services; the cashback in OG Coins, the top-ups and the ranks bring a player back
- **Look at:** other game-service and boosting marketplaces, stores of game items and gold, and marketplaces of paid services in general
- **Flows:**
  - Find and choose: find the right service for a game and trust it enough to buy (`example/home.jsx`, `example/catalog.jsx`, `example/games.jsx`, `example/search.jsx`, `example/offer.jsx`)
  - Cart and checkout: pay for the chosen services quickly and safely, with coins and a promo code (`example/cart.jsx`, `example/order.jsx`, `example/order-result.jsx`)
  - Orders: follow an order to the result and talk to the booster (`example/order-core.js`, `example/orders.jsx`, `example/order-page.jsx`)
  - Wallet: see the balance and the coins, and top up (`example/wallet.jsx`, `example/wallet-page.jsx`, `example/transactions.jsx`)
  - Rank and bonuses: see what the spending gives back and what is next (`example/rank-core.js`, `example/rank.jsx`, `example/bonuses.jsx`)
  - Account: manage the profile, the settings and the preferences (`example/account.jsx`, `example/settings.jsx`, `example/prefs.jsx`)

## Working in the project

- The root `AGENTS.md` holds here too. The rules of the store alone are `project/overgear/CONSTITUTION.md` (ids with `OG`, source `project/overgear/constitution/rules.js`; after an edit run `npm run constitution`); its checks and tests are in `project/overgear/tools/` and `project/overgear/tests/`. Nothing of the store goes into the shared rules, defaults or tools, also when the request arrives at the repository root
- For a broken rule use the `ConstitutionBanner` of `project/overgear/index.jsx`: it knows the shared ids and the OG ids
- Before you change one of these parts, read its notes in `project/overgear/CONSTITUTION.md`: "The components of the sublibrary", "The gaps between blocks", "Page density", "The games of the home page", "The order: the checkout, the cart and the mini-cart", "After the purchase: the orders"
