# Dodo

A pizza delivery site on top of baseui, to test how a project is built (`project/README.md`). The structure is that of the first project: a theme, components, a showcase and an example site.

- **Example** (`example/`): the home page with the stories, the categories under the header, the quick row, the sections of products, the banner; a product in a dialog (the size and the dough of a pizza); the cart; the checkout. Open `/project/dodo/example/`.
- **Showcase** (`index.html`, `showcase/`): the colors the project sets and its components with their states. Open `/project/dodo/`.
- **Theme** (`dodo.css`): the orange of the chain on the light theme of baseui, and the fonts of the site (linked from its CDN).
- **Components** (`components/`): `ProductTile` and `OptionPicker`; they depend on baseui only. Entry for a consumer: `baseui-kit/project/dodo`.

## Data and pictures

The menu (`example/menu-data.js`) was read from a saved copy of the public site (Saint Petersburg, 2026-11-06): 12 sections, the products, their prices and the ids of their pictures. It is **sample data**, not a price list, and nothing is read from the site at run time. The pictures are **linked** from the CDN of the site (`media.dodostatic.net`, the stories from `cdn.inappstory.ru`), none is stored in the repository: a picture that does not load leaves a tile with a fallback.

## Checks

- `tests/` (vitest): the cart as pure functions, the menu data, the components.
- `tools/check/menu.mjs` (a browser check, `project.json` → `checks`): the sections, a pizza from the tile to the cart and the checkout, on a desktop and on a phone, with no sideways scroll.
- `npm run verify` takes the tiers from `project.json`: a change of `example/` is one page (T1), of `components/` a shared part (T2).
