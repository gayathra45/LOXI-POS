# LoxiPOS – Restaurant POS & Product Management System

LoxiPOS is a modern, responsive **Restaurant Point-of-Sale & Product Management** frontend built for the Loxi Technologies internship assignment. It pairs an intuitive **POS Food Ordering** interface with a full **Menu & Products CRUD** management workspace, supporting both **Light Mode** (default) and **Dark Mode** with a custom minimalist geometric SVG brand mark.

## Screenshots

| Desktop (1440px) | Tablet (768px) | Mobile (375px) |
| --- | --- | --- |
| ![Desktop](docs/screenshots/desktop.png) | ![Tablet](docs/screenshots/tablet.png) | ![Mobile](docs/screenshots/mobile.png) |

> Placeholder paths: add your captured screenshots under `docs/screenshots/`.

## Features

### Product Management (CRUD)
- **Create / Edit / Delete / View:** Add new dishes (with photo upload or URL, description, custom Category & Status dropdowns, and optional Small/Medium/Large size pricing), view full product details in a modal, edit in place, and delete only after explicit confirmation.
- **Interactive Stats Cards:** Clickable **Total Products**, **Active Products**, and **Low Stock** cards that filter the table on click.
- **Search & Filters:** 300 ms debounced search across product **name** and **SKU**, combined with custom **Category** and **Status** dropdowns plus a **Clear filters** button (resets pagination to page 1).
- **Pagination:** 10 items per page, Previous/Next + numbered page buttons with ellipses, dynamic `Showing X–Y of Z` summary, and automatic step-back when deleting the last item on the final page.
- **Validation:** Inline field errors on blur and submit, live clearing on fix, case-insensitive SKU uniqueness (allowing an edited product to keep its own SKU), `price > 0`, integer `stock >= 0`, and automatic focus on the first invalid field.
- **Low Stock Indicators:** Amber `Low Stock` (`1 <= stock <= 5`) and red `Out of Stock` (`stock === 0`) badges in both the table and menu cards.

### Restaurant POS Food Ordering
- **Category Tile Strip:** Even-width SVG icon category cards (`All Menu`, `Pizza`, `Burgers`, `Hot Drinks`, `Cold Drinks`, `Desserts`, `Sides`) with live item counts and availability sorting (Active in-stock first, then Out of Stock, then Inactive).
- **Size Variants:** `Small`, `Medium`, and `Large` LKR pricing on sized dishes, allowing multiple sizes of the same dish in one order while enforcing shared stock limits.
- **Full-Height Order Panel:** Auto-incrementing **Order ID** (`#ORD-1001`, `#ORD-1002`, ...), `Take away` / `Dine in` (preset table dropdown + `Custom...` input) / `Delivery` (validated Name, Phone, Address), collapsible **Discount & Voucher** controls (`0%–20%` + custom `%` + promo codes `LOXI10`, `WELCOME15`, `LOXI20`, `VIP25`, `FLAT500`), and 5% tax calculation.
- **Checkout & 80mm Thermal Bill:** Payment Method modal (**Cash** with live Change Due, **Card**, **COD**), **Order Successful** confirmation screen, stock deduction via the async service layer, and a clean 1-page `@media print` 80mm thermal bill receipt.

### UI States, Theme & Responsiveness
- **Dark & Light Modes:** Light mode by default (Deep Midnight Slate `#131722` brand rail + crisp white curved workspace), with a Dark mode toggle (`#D9480F` burnt-orange rail + `#0C0D10` obsidian workspace) persisted in `localStorage`.
- **Feedback States:** Skeleton loaders on fetch, inline button spinners during save/delete/checkout, empty states, error banner with **Retry** (triggerable by typing `__error__` in search), and 3-second auto-dismissing toasts.
- **Responsive:** Verified across `1440px` (desktop), `768px` (tablet), and `375px` (mobile) with zero horizontal page overflow.

## Tech Stack

- **Framework:** Vite + React 18 + TypeScript (`strict`, `noUnusedLocals`, `noUnusedParameters`)
- **Styling:** Plain CSS with CSS custom properties (`tokens.css`, `base.css`, `components.css`) — no Tailwind, no UI libraries, no icon libraries
- **State:** Built-in React hooks only (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`)
- **Dependencies:** `react`, `react-dom`, plus Vite/TypeScript devDependencies only

## Setup & Run

```bash
npm install
npm run dev      # start dev server at http://localhost:5173
npm run build    # type-check (tsc --noEmit) + production build
npm run preview  # serve the production build
```

## Project Structure

```text
src/
  components/
    layout/    Sidebar.tsx
    pos/       PosOrderView.tsx, OrderPanel.tsx
    products/  ProductTable.tsx, ProductRow.tsx, ProductForm.tsx,
               ProductModal.tsx, ProductFilters.tsx, StatsCards.tsx
    ui/        Button.tsx, Badge.tsx, Modal.tsx, ConfirmDialog.tsx,
               Pagination.tsx, Toast.tsx, Spinner.tsx, Skeleton.tsx,
               EmptyState.tsx, ErrorBanner.tsx, Field.tsx
  pages/       ProductsPage.tsx
  services/    productService.ts (async CRUD + checkout, 400–800 ms latency)
  data/        products.ts (24 readonly LKR restaurant items)
  hooks/       useProducts.ts, useCart.ts, useDebounce.ts, useToast.ts, useTheme.ts
  types/       product.ts
  utils/       validation.ts, format.ts, productUtils.ts
  styles/      tokens.css, base.css, components.css
  App.tsx
  main.tsx
```

## Key Architectural Decisions

- **Service Layer Isolation:** UI components never import `src/data/products.ts`. `productService.ts` clones the readonly seed array into an in-memory store, simulates 400–800 ms network latency, enforces case-insensitive SKU uniqueness via `DuplicateSkuError`, and supports error simulation via `__error__` or `SIMULATE_RANDOM_FAILURE`.
- **Plain CSS Design Tokens:** All colors, surfaces, radii, shadows, and typography live in `src/styles/tokens.css` under `[data-theme="dark"]` and `[data-theme="light"]`.
- **Pure Business Logic:** Filtering, availability sorting, pagination (`paginate`, `clampPage`, `getPageItems`), stock-level classification, and stats calculation live as pure functions in `src/utils/productUtils.ts`.
- **Config-Driven Table & Form:** `PRODUCT_COLUMNS` (`ProductTable.tsx`) and `FORM_FIELDS` (`ProductForm.tsx`) drive rendering and payload derivation so new fields can be added with minimal edits.

## How to Add a New Product Field (Example: `barcode`)

1. **Type:** Add `barcode: string;` to `Product` in `src/types/product.ts` (`ProductInput` updates automatically).
2. **Data:** Add `barcode` values to the seed items in `src/data/products.ts`.
3. **Form:** Add `{ name: "barcode", label: "Barcode", control: "text", placeholder: "e.g. 479100000001" }` to `FORM_FIELDS` in `src/components/products/ProductForm.tsx`.
4. **Table:** Add `{ key: "barcode", header: "Barcode", render: (p) => <span className="sku-pill num">{p.barcode}</span> }` to `PRODUCT_COLUMNS` in `src/components/products/ProductTable.tsx`.
5. *(Optional)* Add a `barcode` validator entry in `src/utils/validation.ts` if the field should be required or unique.

## Possible Improvements

- Persist catalog and order history to a backend REST API or `localStorage`.
- Add Kitchen Display (KDS), Order History log, and Sales Analytics reports views.
- Add unit tests for `productUtils.ts` and `validation.ts`, plus end-to-end Playwright smoke tests.
- Add sortable table columns and CSV export for inventory reports.
