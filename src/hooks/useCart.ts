import { useCallback, useMemo, useState } from "react";
import type { CartItem, OrderType, Product } from "../types/product";

const TAX_RATE = 0.05;

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>("Take away");
  const [tableNo, setTableNo] = useState("Table 04");
  const [discountRate, setDiscountRate] = useState(0);

  const addItem = useCallback((product: Product) => {
    if (product.stock <= 0 || product.status !== "Active") return;
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, product, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const decrementItem = useCallback((productId: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscountRate(0);
  }, []);

  /** Sync cart product details (price/stock/deleted) if catalog changes. */
  const syncCatalog = useCallback((catalog: readonly Product[]) => {
    const byId = new Map(catalog.map((p) => [p.id, p]));
    setItems((prev) =>
      prev
        .map((item) => {
          const fresh = byId.get(item.product.id);
          if (!fresh || fresh.stock <= 0 || fresh.status !== "Active") return null;
          return { product: fresh, quantity: Math.min(item.quantity, fresh.stock) };
        })
        .filter((x): x is CartItem => x !== null),
    );
  }, []);

  const summary = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const discount = subtotal * discountRate;
    const tax = (subtotal - discount) * TAX_RATE;
    const total = subtotal - discount + tax;
    return { count, subtotal, discount, tax, total };
  }, [items, discountRate]);

  const getQuantity = useCallback(
    (productId: number) => items.find((i) => i.product.id === productId)?.quantity ?? 0,
    [items],
  );

  return {
    items,
    orderType,
    setOrderType,
    tableNo,
    setTableNo,
    discountRate,
    setDiscountRate,
    summary,
    addItem,
    decrementItem,
    removeItem,
    clearCart,
    syncCatalog,
    getQuantity,
  };
}

