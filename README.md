# LoxiPOS – Restaurant POS & Product Management

LoxiPOS is a modern Restaurant Point-of-Sale and product-management web app built as an internship assignment for Loxi Technologies. It combines a visual **POS Food Ordering** interface (with live cart, order types, tax/discount calculation, receipt preview, and stock-deducting checkout) alongside a full **Menu & Products CRUD** dashboard, complete with **Dark & Light modes**. The sidebar carries a custom 4-dot warm-orange geometric SVG logo mark.

## Screenshots

| Desktop (1440px) | Tablet (768px) | Mobile (375px) |
| --- | --- | --- |
| ![Desktop](docs/screenshots/desktop.png) | ![Tablet](docs/screenshots/tablet.png) | ![Mobile](docs/screenshots/mobile.png) |

> Placeholder paths: drop your screenshots into `docs/screenshots/`.

## Features

- **Dark & Light Modes:** Obsidian dark theme with warm orange (`#F97316`) accents by default, plus a crisp light mode toggle persisted in `localStorage`.
- **Restaurant POS Food Ordering:** Category pill bar (`All Menu`, `Pizza`, `Burgers`, `Hot Drinks`, `Cold Drinks`, `Desserts`, `Sides`), visual food cards with photography and LKR prices, sticky right-hand Order Panel (`Take away`, `Dine in` with table number, `Delivery`), `- / +` steppers, 0%/5%/10% discount toggles, 5% tax, printable Receipt modal, and `Proceed` checkout that deducts live stock.
- **CRUD:** add, edit and delete products, with a confirmation dialog before deleting.
- **Search:** matches name or SKU, case-insensitive, with a 300 ms debounce.
- **Filters:** category and status filters that combine, plus a "Clear filters" button.
- **Pagination:** 10 per page, Previous/Next, numbered pages with ellipses, and a dynamic "Showing 1–10 of N" summary.
  - Any search or filter change returns to page 1.
  - If a delete empties the current page, it steps back one page.
- **Validation:**
  - Inline errors on blur and on submit, cleared as soon as the value is fixed.
  - The first invalid field is focused after a failed submit.
  - SKU uniqueness is case-insensitive, and an edited product keeps its own SKU.
- **Stock badges:** an amber "Low Stock" badge for stock 1–5 and a red "Out of Stock" badge at 0.
- **Stats cards:** Total, Active and Low Stock, computed with `useMemo`.
- **UI states:**
  - Skeleton rows while loading, and button spinners during save and delete.
  - An empty state with a clear-filters or add-first-product action.
  - An error banner with Retry. Type `__error__` in search to trigger it.
  - Toasts that auto-dismiss after 3 s and can be closed manually.
- **Responsive and accessible:**
  - Layouts for 1440, 768 and 375 px, with a drawer navigation on small screens.
  - Labelled inputs, aria-labelled icon buttons, Escape and backdrop to close dialogs, focus trap and visible focus rings.

## Tech Stack

Vite · React 18 · TypeScript (strict, `noUnusedLocals`, `noUnusedParameters`) · plain CSS with custom properties. There are no UI, state or icon libraries. State uses React hooks only.

## Setup & Run

```bash
npm install
npm run dev      # start dev server at http://localhost:5173
npm run build    # type-check + production build
npm run preview  # serve the production build
```

## Project Structure

```text
src/
  components/
    layout/    Sidebar, PageHeader
    products/  ProductTable (column config), ProductRow, ProductForm (field config),
               ProductModal, ProductFilters, StatsCards
    ui/        Button, Badge, Modal, ConfirmDialog, Pagination, Toast, Spinner,
               Skeleton, EmptyState, ErrorBanner, Field
  pages/       ProductsPage
  services/    productService (async, in-memory, simulated latency)
  data/        products (readonly seed data)
  hooks/       useProducts, useDebounce, useToast
  types/       product
  utils/       validation, format, productUtils (pure filter/paginate/stock/stats)
  styles/      tokens.css, base.css, components.css
```

## Key Architectural Decisions

- **Service layer.**
  - Components only talk to `productService`. It clones the seed data into an in-memory store and never mutates the imported array.
  - Each call has 400–800 ms of latency and rejects duplicate SKUs with a `DuplicateSkuError`.
  - `__error__` as the search term, or `SIMULATE_RANDOM_FAILURE`, triggers failures.
- **Plain CSS design tokens.** Colors, type, spacing, radii and shadows live in `tokens.css` as custom properties, so theming is a one-file change.
- **Validation strategy.** A per-field validator map in `validation.ts` is reused for blur, change-to-clear and submit. The service's duplicate-SKU check backs it up and is shown inline.
- **Pure business logic.** `productUtils.ts` holds filtering, pagination (`paginate`, `clampPage`, `getPageItems`), stock level and stats as pure functions. This makes the "step back after delete" behaviour a one-line clamp.
- **Config-driven UI.** `PRODUCT_COLUMNS` (table) and `FORM_FIELDS` (form) are typed arrays that drive rendering.

## How to Add a New Product Field (example: `barcode`)

1. **Type**: in `src/types/product.ts`, add `barcode: string;` to `Product`. `ProductInput` follows automatically.
2. **Data**: in `src/data/products.ts`, add `barcode: "..."` to every seed item.
3. **Form**: in `src/components/products/ProductForm.tsx`, add `{ name: "barcode", label: "Barcode", control: "text" }` to `FORM_FIELDS`. Initial values and the saved payload are derived from this config.
4. **Table**: in `src/components/products/ProductTable.tsx`, add `{ key: "barcode", header: "Barcode", render: (p) => p.barcode }` to `PRODUCT_COLUMNS`.

Fields are optional by default. To make `barcode` required or add a rule, add an entry to the validator map in `src/utils/validation.ts`.
The compiler flags a missing type or data edit.

## Possible Improvements

- Sortable columns and server-side pagination.
- Persist data (localStorage or a real API) and add authentication.
- Bulk actions, CSV import/export, and product images.
- Unit tests for `productUtils` and `validation`, and an e2e smoke test.
- Light/dark theme through the existing tokens, and i18n for currency and labels.
