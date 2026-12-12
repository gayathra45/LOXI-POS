# LoxiPOS – Mini POS Product Management System

A frontend **Mini POS – Product Management System** built with React 18, TypeScript (strict mode), Vite, and plain CSS custom properties for the **Loxi Technologies** frontend internship assignment. The app opens directly on the **Products Management** CRUD workspace, with an optional **POS Order** view available in the sidebar.

[![Live Demo](https://img.shields.io/badge/Live_Demo-LoxiPOS_on_Vercel-orange?style=for-the-badge&logo=vercel&logoColor=white)](https://loxipos.vercel.app/)

---

## Screenshots

### Light Mode (Default)

| Products Management Dashboard | POS Menu & Order Panel (Bonus) |
| :---: | :---: |
| ![Light Mode Products](docs/screenshots/light-products.png) | ![Light Mode POS Menu](docs/screenshots/light-menu.jpg) |

### Dark Mode

| Products Management Dashboard | POS Menu & Order Panel (Bonus) |
| :---: | :---: |
| ![Dark Mode Products](docs/screenshots/dark-products.png) | ![Dark Mode POS Menu](docs/screenshots/dark-menu.jpg) |

### Modals & Bill Preview

| Add / Edit Product Modal | 80mm Thermal Bill Preview (Bonus) |
| :---: | :---: |
| ![Add Product Modal](docs/screenshots/add-product-modal.jpg) | ![Bill Preview](docs/screenshots/bill-preview.jpg) |

---

## Features

- **Product CRUD & Details:** Create, view details, edit in place, and delete products (with explicit confirmation dialog) across a 24-item LKR catalog.
- **Search & Filtering:** 300 ms debounced search by product name or SKU, combined with Category, Status, and clickable StatsCard quick-filters plus **Clear filters** (resets to page 1).
- **Pagination:** 10 items per page with Previous/Next, numbered page buttons (ellipsis support), dynamic item range summary, and automatic step-back when deleting the last item on the final page.
- **Form Validation:** Inline blur/submit validation, live error clearing, case-insensitive SKU uniqueness (preserving own SKU on edit), `price > 0`, integer `stock >= 0`, and auto-focus on the first invalid field.
- **Low Stock & Stats:** Amber **Low Stock** (`1–5`) and red **Out of Stock** (`0`) badges alongside live **Total**, **Active**, and **Low Stock** stats cards.
- **UI States & Feedback:** Loading skeletons, inline action spinners, contextual empty states, error banner with **Retry**, and 3-second auto-dismissing toasts.
- **Themes & Responsiveness:** Light mode (default) and Dark mode persisted in `localStorage`, responsive across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) with zero horizontal overflow.

> **Optional Bonus – POS Order View:** Accessible from the **Menu** tab in the sidebar, providing a simulated restaurant ordering UI (category tiles, size variants, live cart, discount/voucher codes, Cash/Card/COD confirmation modal, and printable thermal bill). Built purely in frontend state with no external payment SDKs.

---

## Tech Stack

- **React 18** & **Vite**
- **TypeScript** (`strict`, `noUnusedLocals`, `noUnusedParameters`, `forceConsistentCasingInFileNames`)
- **Plain CSS** with CSS custom properties (no Tailwind, UI libraries, or icon libraries)
- **Built-in React Hooks** only (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`)

---

## Getting Started

```bash
git clone https://github.com/gayathra45/LOXI-POS.git
cd LOXI-POS
npm install
npm run dev      # Start dev server at http://localhost:5173
npm run build    # Type-check (tsc --noEmit) and build for production
```

---

## Project Structure

```text
src/
├── App.tsx
├── main.tsx
├── vite-env.d.ts
├── components/
│   ├── layout/      Sidebar.tsx
│   ├── pos/         PosOrderView.tsx, OrderPanel.tsx, PaymentModal.tsx, ThermalBill.tsx
│   ├── products/    ProductTable.tsx, ProductRow.tsx, ProductForm.tsx,
│   │                ProductModal.tsx, ProductFilters.tsx, StatsCards.tsx
│   └── ui/          Badge.tsx, Button.tsx, ConfirmDialog.tsx, EmptyState.tsx,
│                    ErrorBanner.tsx, Field.tsx, Modal.tsx, Pagination.tsx,
│                    Skeleton.tsx, Spinner.tsx, Toast.tsx
├── data/            products.ts
├── hooks/           useProducts.ts, useDebounce.ts, useToast.ts, useTheme.ts, useCart.ts
├── pages/           ProductsPage.tsx
├── services/        productService.ts
├── styles/          tokens.css, base.css, components.css
├── types/           product.ts
└── utils/           format.ts, productUtils.ts, validation.ts
```

---

## Key Architectural Decisions

- **Async Service Layer (`src/services/productService.ts`):** UI components never import or mutate `src/data/products.ts`. All CRUD calls run through an async in-memory store with simulated latency and `DuplicateSkuError` checks, making backend replacement isolated to one file.
- **Plain CSS Design Tokens (`src/styles/tokens.css`):** Theme surfaces, typography, spacing, radii, and elevation are defined via CSS custom properties under Light and Dark themes with zero styling dependencies.
- **Pure Utilities (`src/utils/productUtils.ts`, `format.ts`):** Search matching, filtering, pagination (`paginate`, `clampPage`, `getPageItems`), stock-level checks, stats computation, and LKR formatting are pure functions decoupled from React state.
- **Inline Validation (`src/utils/validation.ts`):** A typed per-field validator map drives blur, live-clear, and submit checks, with server-side duplicate-SKU errors mapped directly back to the SKU field.
- **Config-Driven UI (`PRODUCT_COLUMNS` & `FORM_FIELDS`):** Table columns and core form fields are defined via typed config arrays so adding new product attributes (such as `barcode`) requires minimal, localized edits.

---

## Testing Simulated States

- **Simulated Latency (`400–800 ms`):** Every service call includes artificial network delay to exercise loading skeletons and inline button spinners.
- **Error Banner & Retry:** Type `__error__` into the search bar to trigger a simulated fetch failure (`ErrorBanner` with **Retry**); clear the search to recover.
- **Random Failures (Dev):** Set `SIMULATE_RANDOM_FAILURE = true` in `src/services/productService.ts` to simulate a 10% failure rate across CRUD actions.

---

## Possible Improvements

- **Backend API & Database:** Connect `productService.ts` to a persistent REST/GraphQL backend.
- **Authentication & RBAC:** Add role-based access control separating cashier and manager permissions.
- **Barcode Scanner Support:** Add keyboard-wedge/WebHID barcode input for fast catalog lookup.
- **Automated Testing:** Add Vitest unit tests for `productUtils.ts` and `validation.ts`, plus Playwright end-to-end tests.
