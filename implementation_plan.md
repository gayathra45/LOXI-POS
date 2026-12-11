# LoxiPOS – Implementation Plan

## Inputs
> The workspace is empty: the PDF brief and POS screenshots did not arrive. I'm working from your prompt alone. If you send the PDF, I'll reconcile any differences before building.

## Stack
Vite + React 18 + TypeScript (strict, `noUnusedLocals`, `noUnusedParameters`). Plain CSS tokens. React hooks only. Dependencies: `react`, `react-dom`, plus Vite/TS dev deps. Node 22 is available.

## Architecture
- **types/product.ts**: `Product`, `ProductInput`, `CATEGORIES`, `LOW_STOCK_THRESHOLD`.
- **data/products.ts**: 24 readonly LKR products, with ≥4 low-stock (one with 0 stock) and ≥3 inactive.
- **services/productService.ts**: async CRUD with 400–800 ms latency, an in-memory clone, case-insensitive SKU uniqueness, the `__error__` trigger and the `SIMULATE_RANDOM_FAILURE` flag.
- **utils/**:
  - `productUtils.ts`: pure filter, paginate, page-range (ellipsis), stock-status and stats functions.
  - `validation.ts`: per-field validators driven by a field config.
  - `format.ts`: LKR currency formatting.
- **hooks/**:
  - `useProducts`: fetch, CRUD, loading/error state, filters, page.
  - `useDebounce`
  - `useToast`
- **Config-driven**: a typed `COLUMNS` array in `ProductTable` and a typed `FORM_FIELDS` array in `ProductForm`. A new field only touches the type, the data, and those two configs.
- **UI**: sidebar (SVG LoxiPOS mark, mobile drawer), page header, stats cards, filters, table, skeleton, empty state, error banner, modal, confirm dialog, toasts, and pagination.

## Milestones and commits (≥10)
1. `chore: scaffold vite react typescript project` (+ `.gitignore`)
2. `feat: add product types and mock dataset`
3. `feat: implement async product service layer`
4. `feat: add validation and pure product utilities`
5. `feat: add custom hooks for products, debounce and toasts`
6. `style: add css design tokens and base styles`
7. `feat: build reusable ui primitives`
8. `feat: build layout and product management components`
9. `feat: wire up products page with crud, filters and pagination`
10. `fix: polish responsive layout and accessibility`
11. `docs: add comprehensive README`

## Verification
Run `npm run build`. Check the running app in a browser at 1440, 768 and 375 px against the acceptance checklist. Fix any issues found.

