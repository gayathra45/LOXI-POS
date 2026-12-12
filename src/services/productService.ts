import { PRODUCTS } from "../data/products";
import type { Product, ProductInput } from "../types/product";
import { matchesSearch } from "../utils/productUtils";

/** Dev-only: when true, ~10% of calls reject with a generic error. */
const SIMULATE_RANDOM_FAILURE = false;

const MIN_LATENCY_MS = 400;
const MAX_LATENCY_MS = 800;

export class DuplicateSkuError extends Error {
  constructor(sku: string) {
    super(`SKU "${sku}" already exists`);
    this.name = "DuplicateSkuError";
  }
}

let store: Product[] = PRODUCTS.map((p) => ({ ...p }));

function delay(): Promise<void> {
  const ms = MIN_LATENCY_MS + Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function maybeFail(): void {
  if (SIMULATE_RANDOM_FAILURE && Math.random() < 0.1) {
    throw new Error("Something went wrong");
  }
}

function skuTaken(sku: string, ignoreId?: number): boolean {
  const needle = sku.trim().toLowerCase();
  return store.some((p) => p.id !== ignoreId && p.sku.toLowerCase() === needle);
}

function normalize(input: ProductInput): ProductInput {
  return { ...input, name: input.name.trim(), sku: input.sku.trim() };
}

export async function getProducts(options?: { search?: string }): Promise<Product[]> {
  await delay();
  if (options?.search?.trim() === "__error__") {
    throw new Error("Something went wrong");
  }
  maybeFail();
  const search = options?.search ?? "";
  return store.filter((p) => matchesSearch(p, search)).map((p) => ({ ...p }));
}

export async function getProductById(id: number): Promise<Product> {
  await delay();
  maybeFail();
  const found = store.find((p) => p.id === id);
  if (!found) throw new Error(`Product ${id} not found`);
  return { ...found };
}

export async function createProduct(input: ProductInput): Promise<Product> {
  await delay();
  maybeFail();
  const data = normalize(input);
  if (skuTaken(data.sku)) throw new DuplicateSkuError(data.sku);
  const id = store.length > 0 ? Math.max(...store.map((p) => p.id)) + 1 : 1;
  const created: Product = { id, ...data };
  store = [...store, created];
  return { ...created };
}

export async function updateProduct(id: number, input: ProductInput): Promise<Product> {
  await delay();
  maybeFail();
  const data = normalize(input);
  if (!store.some((p) => p.id === id)) throw new Error(`Product ${id} not found`);
  if (skuTaken(data.sku, id)) throw new DuplicateSkuError(data.sku);
  const updated: Product = { id, ...data };
  store = store.map((p) => (p.id === id ? updated : p));
  return { ...updated };
}

export async function deleteProduct(id: number): Promise<void> {
  await delay();
  maybeFail();
  if (!store.some((p) => p.id === id)) throw new Error(`Product ${id} not found`);
  store = store.filter((p) => p.id !== id);
}

export async function placeOrder(
  items: readonly { productId: number; quantity: number }[],
): Promise<Product[]> {
  await delay();
  maybeFail();
  const map = new Map(items.map((i) => [i.productId, i.quantity]));
  for (const [id, qty] of map) {
    const prod = store.find((p) => p.id === id);
    if (!prod) throw new Error("An item in your order is no longer available");
    if (prod.stock < qty) {
      throw new Error(`Only ${prod.stock} left for ${prod.name}`);
    }
  }
  store = store.map((p) => {
    const qty = map.get(p.id);
    return qty ? { ...p, stock: Math.max(0, p.stock - qty) } : p;
  });
  return store.map((p) => ({ ...p }));
}
