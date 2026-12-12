export type ProductStatus = "Active" | "Inactive";

export type ProductSize = "Small" | "Medium" | "Large";

export interface SizeOption {
  size: ProductSize;
  price: number;
}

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
  sizes?: readonly SizeOption[];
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

export type PaymentMethod = "Cash" | "Card" | "COD";

export interface DeliveryInfo {
  name: string;
  phone: string;
  address: string;
}

export interface CartItem {
  key: string;
  product: Product;
  size?: ProductSize;
  unitPrice: number;
  quantity: number;
}
