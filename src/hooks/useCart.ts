import { useCallback, useMemo, useState } from "react";
import type { CartItem, DeliveryInfo, OrderType, Product, ProductSize } from "../types/product";

const EMPTY_DELIVERY: DeliveryInfo = { name: "", phone: "", address: "" };

const TAX_RATE = 0.05;

export interface Voucher {
  code: string;
  label: string;
  kind: "percent" | "flat";
  value: number;
}

export const VOUCHERS: readonly Voucher[] = [
  { code: "LOXI10", label: "10% off", kind: "percent", value: 0.1 },
  { code: "WELCOME15", label: "15% off", kind: "percent", value: 0.15 },
  { code: "LOXI20", label: "20% off", kind: "percent", value: 0.2 },
  { code: "VIP25", label: "25% off", kind: "percent", value: 0.25 },
  { code: "FLAT500", label: "LKR 500 off", kind: "flat", value: 500 },
];

export function makeCartKey(productId: number, size?: ProductSize): string {
  return `${productId}:${size ?? "std"}`;
}

function resolveUnitPrice(product: Product, size?: ProductSize): number {
  if (size && product.sizes) {
    const match = product.sizes.find((s) => s.size === size);
    if (match) return match.price;
  }
  return product.price;
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>("Take away");
  const [tableNo, setTableNo] = useState("Table 04");
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>(EMPTY_DELIVERY);
  const [discountRate, setDiscountRate] = useState(0);
  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);
  const [orderSeq, setOrderSeq] = useState(1001);

  const orderId = `#ORD-${orderSeq}`;

  const addItem = useCallback((product: Product, size?: ProductSize) => {
    if (product.stock <= 0 || product.status !== "Active") return;
    const key = makeCartKey(product.id, size);
    const unitPrice = resolveUnitPrice(product, size);
    setItems((prev) => {
      const totalForProduct = prev
        .filter((i) => i.product.id === product.id)
        .reduce((sum, i) => sum + i.quantity, 0);
      if (totalForProduct >= product.stock) return prev;

      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, product, unitPrice, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { key, product, size, unitPrice, quantity: 1 }];
    });
  }, []);

  const decrementItem = useCallback((key: string) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const applyVoucher = useCallback((rawCode: string): { ok: true; voucher: Voucher } | { ok: false; error: string } => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, error: "Enter a voucher code" };
    }
    const found = VOUCHERS.find((v) => v.code === normalized);
    if (!found) {
      return { ok: false, error: "Invalid code. Try LOXI10, WELCOME15, LOXI20, VIP25, or FLAT500" };
    }
    setAppliedVoucher(found);
    return { ok: true, voucher: found };
  }, []);

  const removeVoucher = useCallback(() => {
    setAppliedVoucher(null);
  }, []);

  const updateDeliveryField = useCallback((field: keyof DeliveryInfo, value: string) => {
    setDeliveryInfo((prev) => ({ ...prev, [field]: value }));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscountRate(0);
    setAppliedVoucher(null);
    setDeliveryInfo(EMPTY_DELIVERY);
  }, []);

  const completeOrder = useCallback(() => {
    setItems([]);
    setDiscountRate(0);
    setAppliedVoucher(null);
    setDeliveryInfo(EMPTY_DELIVERY);
    setOrderSeq((n) => n + 1);
  }, []);

  /** Sync cart product details (price/stock/deleted) if catalog changes. */
  const syncCatalog = useCallback((catalog: readonly Product[]) => {
    const byId = new Map(catalog.map((p) => [p.id, p]));
    setItems((prev) => {
      const usedPerProduct = new Map<number, number>();
      const next: CartItem[] = [];
      for (const item of prev) {
        const fresh = byId.get(item.product.id);
        if (!fresh || fresh.stock <= 0 || fresh.status !== "Active") continue;
        const already = usedPerProduct.get(fresh.id) ?? 0;
        const allowed = Math.min(item.quantity, Math.max(0, fresh.stock - already));
        if (allowed <= 0) continue;
        usedPerProduct.set(fresh.id, already + allowed);
        next.push({
          ...item,
          product: fresh,
          unitPrice: resolveUnitPrice(fresh, item.size),
          quantity: allowed,
        });
      }
      return next;
    });
  }, []);

  const summary = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const manualDiscount = subtotal * discountRate;
    const afterManual = Math.max(0, subtotal - manualDiscount);
    const voucherDiscount = appliedVoucher
      ? appliedVoucher.kind === "percent"
        ? afterManual * appliedVoucher.value
        : Math.min(afterManual, appliedVoucher.value)
      : 0;
    const discount = manualDiscount + voucherDiscount;
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * TAX_RATE;
    const total = taxable + tax;
    return { count, subtotal, manualDiscount, voucherDiscount, discount, tax, total };
  }, [items, discountRate, appliedVoucher]);

  const getQuantity = useCallback(
    (productId: number, size?: ProductSize) =>
      items.find((i) => i.key === makeCartKey(productId, size))?.quantity ?? 0,
    [items],
  );

  const getTotalForProduct = useCallback(
    (productId: number) =>
      items
        .filter((i) => i.product.id === productId)
        .reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );

  return {
    items,
    orderId,
    orderType,
    setOrderType,
    tableNo,
    setTableNo,
    deliveryInfo,
    updateDeliveryField,
    discountRate,
    setDiscountRate,
    appliedVoucher,
    applyVoucher,
    removeVoucher,
    summary,
    addItem,
    decrementItem,
    removeItem,
    clearCart,
    completeOrder,
    syncCatalog,
    getQuantity,
    getTotalForProduct,
  };
}
