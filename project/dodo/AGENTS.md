# Instructions for Dodo

## The map

- **What:** a pizza delivery site: a menu of pizzas, combos, snacks and drinks, a product with its options, the cart and the checkout
- **Who:** hungry people who want their usual order or a good deal fast, often on a phone
- **Business:** orders of food; combos, offers and the upsell in the cart raise the order
- **Look at:** other pizza and food delivery sites and apps
- **Flows:**
  - Choose from the menu: find something to eat and pick its size and options (`example/home.jsx`, `example/product.jsx`, `example/menu-data.js`)
  - Cart and checkout: check the order and pay for it with the address and the phone (`example/cart-core.js`, `example/cart.jsx`)

## Working in the project

- Read the root `AGENTS.md` first: the lenses, the defaults and the checks. This project has no rules of its own yet; its tests are in `project/dodo/tests` and its checks in `project/dodo/tools/check`
- Generated from `project/dodo/project.json` by `tools/build/projects.mjs`: change the map there
