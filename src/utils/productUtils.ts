import {
  LOW_STOCK_THRESHOLD,
  type Product,
  type ProductStatus,
} from "../types/product";

export const PAGE_SIZE = 10;

export interface ProductFilterState {
  search: string;
  category: string; // "" = all categories
  status: "" | ProductStatus; // "" = all statuses
  lowStockOnly?: boolean;
}

export const EMPTY_FILTERS: ProductFilterState = {
  search: "",
  category: "",
  status: "",
  lowStockOnly: false,
};

export type StockLevel = "ok" | "low" | "out";

export interface ProductStats {
  total: number;
  active: number;
  lowStock: number;
}

export interface PageSlice<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
  from: number;
  to: number;
}

export type PageItem = number | "ellipsis-start" | "ellipsis-end";

export function matchesSearch(product: Product, search: string): boolean {
  const needle = search.trim().toLowerCase();
  if (!needle) return true;
  return (
    product.name.toLowerCase().includes(needle) || product.sku.toLowerCase().includes(needle)
  );
}

export function filterProducts(
  products: readonly Product[],
  filters: ProductFilterState,
): Product[] {
  return products.filter(
    (p) =>
      matchesSearch(p, filters.search) &&
      (filters.category === "" || p.category === filters.category) &&
      (filters.status === "" || p.status === filters.status) &&
      (!filters.lowStockOnly || p.stock <= LOW_STOCK_THRESHOLD),
  );
}

export function hasActiveFilters(filters: ProductFilterState): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.category !== "" ||
    filters.status !== "" ||
    Boolean(filters.lowStockOnly)
  );
}

export function getStockLevel(stock: number): StockLevel {
  if (stock === 0) return "out";
  if (stock <= LOW_STOCK_THRESHOLD) return "low";
  return "ok";
}

function availabilityRank(product: Product): number {
  if (product.status === "Active" && product.stock > 0) return 0;
  if (product.status === "Active" && product.stock === 0) return 1;
  return 2;
}

/** Sorts menu items so Active & in-stock appear first, then Out of Stock, then Inactive. */
export function sortByAvailability(products: readonly Product[]): Product[] {
  return [...products].sort((a, b) => availabilityRank(a) - availabilityRank(b));
}

export function computeStats(products: readonly Product[]): ProductStats {
  return {
    total: products.length,
    active: products.filter((p) => p.status === "Active").length,
    lowStock: products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD).length,
  };
}

export function getTotalPages(totalItems: number, pageSize = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(totalItems / pageSize));
}

/** Clamps `page` into the valid range; this is what steps back after a delete empties the last page. */
export function clampPage(page: number, totalItems: number, pageSize = PAGE_SIZE): number {
  return Math.min(Math.max(1, page), getTotalPages(totalItems, pageSize));
}

export function paginate<T>(items: readonly T[], page: number, pageSize = PAGE_SIZE): PageSlice<T> {
  const totalItems = items.length;
  const safePage = clampPage(page, totalItems, pageSize);
  const start = (safePage - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  return {
    items: slice,
    page: safePage,
    totalPages: getTotalPages(totalItems, pageSize),
    totalItems,
    from: totalItems === 0 ? 0 : start + 1,
    to: start + slice.length,
  };
}

/** Page buttons with ellipses, e.g. 1 … 4 5 6 … 12 */
export function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const items: PageItem[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) items.push("ellipsis-start");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < totalPages - 1) items.push("ellipsis-end");
  items.push(totalPages);
  return items;
}

