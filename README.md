# LoxiPOS – Mini POS Product Management System

**LoxiPOS** is a production-quality **Mini POS – Product Management System** built with React 18, TypeScript (strict mode), Vite, and plain CSS custom properties for the **Loxi Technologies** frontend engineering internship assignment.

The application opens directly on the **Products Management** CRUD workspace (with full search, filtering, pagination, inline validation, and stock monitoring) and also includes an interactive **Restaurant POS Order** view accessible from the sidebar.

[![Live Demo](https://img.shields.io/badge/Live_Demo-LoxiPOS_on_Vercel-F97316?style=for-the-badge&logo=vercel&logoColor=white)](https://loxipos.vercel.app/)

---

## Screenshots

### Light Mode (Default)

| POS Menu & Live Order Panel | Products Management Dashboard |
| :---: | :---: |
| ![Light Mode POS Menu](docs/screenshots/light-menu.jpg) | ![Light Mode Products](docs/screenshots/light-products.png) |

### Dark Mode

| POS Menu & Live Order Panel | Products Management Dashboard |
| :---: | :---: |
| ![Dark Mode POS Menu](docs/screenshots/dark-menu.jpg) | ![Dark Mode Products](docs/screenshots/dark-products.png) |

### Modals & Thermal Bill Preview

| 80mm Thermal Bill Preview | Add / Edit Product Modal |
| :---: | :---: |
| ![Bill Preview](docs/screenshots/bill-preview.jpg) | ![Add Product Modal](docs/screenshots/add-product-modal.jpg) |

---

## Features

### Product Management (Default View)
- **Full Product CRUD & Details:**
  - **Create:** Add new products via modal form with custom Category & Status dropdowns, optional photo upload (or image URL) with live preview, short description, and optional `Small / Medium / Large` size pricing.
  - **Read & View Details:** Scannable product table displaying thumbnails, descriptions, monospace SKU pills, category chips, tabular LKR prices, stock badges, status indicators, and a dedicated **View Details** modal (`Eye` action) with direct Edit shortcut.
  - **Update:** Edit any product in place with pre-filled values and live table updates.
  - **Delete:** Explicit confirmation dialog (`"Delete <name>? This cannot be undone."`) before deletion.
- **Debounced Name & SKU Search:** Case-insensitive search across both product **name** and **SKU** with a `300 ms` debounce (`useDebounce`).
- **Category, Status & StatsCard Quick-Filters:**
  - Custom rounded dropdowns for **Category** (`Pizza`, `Burgers`, `Hot Drinks`, `Cold Drinks`, `Desserts`, `Sides`) and **Status** (`Active`, `Inactive`), plus a **Clear filters** button.
  - Clickable **StatsCards** (**Total Products**, **Active Products**, **Low Stock**) that dynamically filter the table on click.
  - All filters combine cleanly and immediately reset pagination to page `1`.
- **Pagination:**
  - `10` products per page (`PAGE_SIZE = 10`) with **Previous / Next** buttons, numbered page buttons (with ellipsis support), and dynamic `"Showing X–Y of Z"` summary text.
  - Automatically steps back to the previous page if deleting an item empties the current last page (`clampPage`).
- **Inline Form Validation & SKU Uniqueness:**
  - Validates on field blur and form submit, clearing errors immediately as the user fixes each field.
  - Enforces required `name`, `sku`, `category`, `price` (`> 0`), `stock` (integer `>= 0`), and `status`.
  - Case-insensitive SKU uniqueness check (allowing an edited product to keep its own SKU) backed by both client validation and the async service layer (`DuplicateSkuError`).
  - Automatically focuses the first invalid input on failed submit and disables Save with an inline spinner while submitting.
- **Low Stock & Out of Stock Indicators:**
  - Amber **Low Stock** badge when `1 <= stock <= 5` (`LOW_STOCK_THRESHOLD = 5`).
  - Red **Out of Stock** badge when `stock === 0`.
- **Light & Dark Theme Toggle:**
  - Defaults to crisp **Light Mode** (`#131722` deep midnight slate rail + curved white workspace) with a persistent **Dark Mode** toggle (`#D9480F` burnt-orange rail + `#0C0D10` obsidian workspace) stored in `localStorage`.
- **UI States & Feedback:**
  - Loading skeleton rows on fetch and inline button spinners during save/delete/checkout.
  - Contextual empty states (`"No products found"` with **Clear filters**, or `"Add your first product"` when empty).
  - Error banner with **Retry** on load failure and 3-second auto-dismissing (and manually dismissible) **Toasts** (`"Product added"`, `"Product updated"`, `"Product deleted"`).
- **Responsive & Accessible:**
  - Verified across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`) with zero horizontal page overflow, keyboard-accessible modals (`Escape` + backdrop click + focus trap), proper `<label htmlFor>`, and `aria-label` on icon buttons.

### Optional POS Order View (Sidebar → Menu)
- Accessible from the **Menu** item in the sidebar: visual dish cards sorted by availability (Active & in-stock first), custom SVG category tiles with live item counts, `Small / Medium / Large` size selection, full-height **Order Panel** with auto-incrementing Order ID (`#ORD-1001`), `Take away` / `Dine in` (preset + custom table dropdown) / `Delivery` (validated customer details), collapsible **Discount & Voucher** controls, **Cash / Card / COD** payment modal with order confirmation, and a clean 1-page `@media print` 80mm thermal bill receipt.

---

## Tech Stack

- **Framework:** React 18 + Vite
- **Language:** TypeScript (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `forceConsistentCasingInFileNames: true`)
- **Styling:** Plain CSS with CSS custom properties (design tokens in `src/styles/`) — no Tailwind, no CSS-in-JS, no UI component libraries, no icon libraries (clean inline SVGs only)
- **State Management:** Built-in React hooks only (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`) — zero external state libraries
- **Runtime Dependencies:** `react` and `react-dom` only

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/gayathra45/LOXI-POS.git
cd LOXI-POS

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:5173)
npm run dev

# 4. Type-check and build for production
npm run build

# 5. Preview the production build locally
npm run preview
```

---

## Project Structure

```text
src/
├── App.tsx
├── main.tsx
├── vite-env.d.ts
├── components/
│   ├── layout/
│   │   └── Sidebar.tsx
│   ├── pos/
│   │   ├── OrderPanel.tsx
│   │   ├── PaymentModal.tsx
│   │   ├── PosOrderView.tsx
│   │   └── ThermalBill.tsx
│   ├── products/
│   │   ├── ProductFilters.tsx
│   │   ├── ProductForm.tsx
│   │   ├── ProductModal.tsx
│   │   ├── ProductRow.tsx
│   │   ├── ProductTable.tsx
│   │   └── StatsCards.tsx
│   └── ui/
│       ├── Badge.tsx
│       ├── Button.tsx
│       ├── ConfirmDialog.tsx
│       ├── EmptyState.tsx
│       ├── ErrorBanner.tsx
│       ├── Field.tsx
│       ├── Modal.tsx
│       ├── Pagination.tsx
│       ├── Skeleton.tsx
│       ├── Spinner.tsx
│       └── Toast.tsx
├── data/
│   └── products.ts
├── hooks/
│   ├── useCart.ts
│   ├── useDebounce.ts
│   ├── useProducts.ts
│   ├── useTheme.ts
│   └── useToast.ts
├── pages/
│   └── ProductsPage.tsx
├── services/
│   └── productService.ts
├── styles/
│   ├── tokens.css
│   ├── base.css
│   └── components.css
├── types/
│   └── product.ts
└── utils/
    ├── format.ts
    ├── productUtils.ts
    └── validation.ts
```

---

## Key Architectural Decisions

- **Async Service Layer (`src/services/productService.ts`):** UI components never import or mutate `src/data/products.ts`. All reads and writes go through `getProducts`, `getProductById`, `createProduct`, `updateProduct`, `deleteProduct`, and `placeOrder`, operating on a cloned in-memory store with `400–800 ms` simulated latency. Swapping to a real REST API only requires replacing this file.
- **Plain CSS Design Tokens (`src/styles/tokens.css`):** Surface, text, border, accent, radius, spacing, and elevation tokens are defined as CSS custom properties under `[data-theme="light"]` and `[data-theme="dark"]`, enabling instant theme switching and consistent styling with zero third-party CSS overhead.
- **Pure Utility Functions (`src/utils/productUtils.ts`, `src/utils/format.ts`):** Search matching, multi-criteria filtering, availability sorting, pagination (`paginate`, `clampPage`, `getPageItems`), stock-level checks, stats calculation, and LKR currency formatting are isolated as pure functions—making edge cases like last-page delete step-back trivial to reason about and test.
- **Inline Validation Strategy (`src/utils/validation.ts`):** A typed per-field validator map powers blur validation, live error clearing on change, and full-form submit validation. Server-side `DuplicateSkuError` rejections map directly back onto the inline `sku` field.
- **Config-Driven Table & Form (`PRODUCT_COLUMNS` & `FORM_FIELDS`):** Table columns in `ProductTable.tsx` and core form inputs in `ProductForm.tsx` are driven by typed configuration arrays, keeping the UI cleanly extensible for new product attributes.

---

## How to Add a New Product Field (Example: `barcode`)

Because the model, form, and table are cleanly structured and config-driven, adding a `barcode` field end-to-end requires only minimal edits:

1. **Data Model (`src/types/product.ts`):** Add `barcode: string;` to the `Product` interface (`ProductInput` updates automatically via `Omit<Product, "id">`).
2. **Seed Data (`src/data/products.ts`):** Add a `barcode` value to each product in `PRODUCTS`.
3. **Form (`src/components/products/ProductForm.tsx`):** Add `{ name: "barcode", label: "Barcode", control: "text", placeholder: "e.g. 479100000001" }` to `FORM_FIELDS`, and include `barcode: effectiveValues.barcode.trim()` in `handleSubmit`.
4. **Table (`src/components/products/ProductTable.tsx`):** Add `{ key: "barcode", header: "Barcode", render: (p) => <span className="sku-pill num">{p.barcode}</span> }` to `PRODUCT_COLUMNS`.
5. **Validation (Optional — `src/utils/validation.ts`):** Add a `barcode` validator entry to `validators` if the field should be required or follow a specific format.

---

## Testing Simulated States

The service layer (`src/services/productService.ts`) includes built-in hooks for testing async UI states without a backend:

- **Loading Skeletons & Button Spinners:** Every service call simulates **`400–800 ms`** of network latency (`MIN_LATENCY_MS` / `MAX_LATENCY_MS`), displaying table skeletons on initial/search loads and inline spinners on Save, Delete, and Checkout.
- **Error Banner & Retry:** Type **`__error__`** into the top search bar. After the 300 ms debounce, `getProducts()` rejects with `new Error("Something went wrong")`, displaying `ErrorBanner` with a working **Retry** button. Clear the search input to recover.
- **Random Failure Simulation (Dev):** Toggle `const SIMULATE_RANDOM_FAILURE = true;` in `src/services/productService.ts` to trigger a 10% random failure probability across all CRUD operations (testing error Toasts and recovery).

---

## Possible Improvements

- **Backend API & Database Integration:** Replace the in-memory `productService.ts` store with a real REST/GraphQL backend and persistent database (PostgreSQL / MongoDB).
- **Authentication & Role-Based Access Control (RBAC):** Add cashier/manager login and permission guards so only managers can edit pricing or delete catalog items.
- **Barcode Scanner Hardware Support:** Add keyboard-wedge / WebHID barcode scanner listeners to look up or add items directly by scanning product barcodes.
- **Automated Testing:** Add Vitest unit tests for pure utilities (`productUtils.ts`, `validation.ts`, `format.ts`) and Playwright end-to-end tests for CRUD, validation, and pagination flows.
