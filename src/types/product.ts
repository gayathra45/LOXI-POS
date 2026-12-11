export type ProductStatus = "Active" | "Inactive";

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
}

export type ProductInput = Omit<Product, "id">;

export const CATEGORIES = [
  "Electronics",
  "Accessories",
  "Stationery",
  "Beverages",
  "Home",
  "Groceries",
] as const;

export const LOW_STOCK_THRESHOLD = 5;

