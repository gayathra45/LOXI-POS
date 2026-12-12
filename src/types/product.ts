export type ProductStatus = "Active" | "Inactive";

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
  description?: string;
  image?: string;
}

export type ProductInput = Omit<Product, "id">;

export const CATEGORIES = [
  "Pizza",
  "Burgers",
  "Hot Drinks",
  "Cold Drinks",
  "Desserts",
  "Sides",
] as const;

export const LOW_STOCK_THRESHOLD = 5;

export type OrderType = "Take away" | "Dine in" | "Delivery";

export interface CartItem {
  product: Product;
  quantity: number;
}
