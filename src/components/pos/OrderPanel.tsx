import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Voucher } from "../../hooks/useCart";
import type {
  CartItem,
  DeliveryInfo,
  OrderType,
  PaymentMethod,
  Product,
  ProductSize,
} from "../../types/product";
import { formatLKR } from "../../utils/format";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

const ORDER_TYPES: readonly OrderType[] = ["Take away", "Dine in", "Delivery"];
const PRESET_TABLES = [
  "Table 01",
  "Table 02",
  "Table 03",
  "Table 04",
  "Table 05",
  "Table 06",
  "Table 07",
  "Table 08",
  "VIP Lounge 1",
  "VIP Lounge 2",
  "Patio 01",
  "Patio 02",
] as const;
const CUSTOM_TABLE_OPTION = "__custom__";
const PRESET_DISCOUNTS = [
  { label: "0%", rate: 0 },
  { label: "5%", rate: 0.05 },
  { label: "10%", rate: 0.1 },
  { label: "15%", rate: 0.15 },
  { label: "20%", rate: 0.2 },
] as const;
const CUSTOM_DISCOUNT_OPTION = "__more__";

const PAYMENT_OPTIONS: readonly {
  method: PaymentMethod;
  label: string;
  sub: string;
}[] = [
  { method: "Cash", label: "Cash", sub: "Pay with cash at counter" },
  { method: "Card", label: "Card", sub: "Visa, Mastercard or debit" },
  { method: "COD", label: "COD", sub: "Cash on delivery" },
];

interface CompletedOrderSnapshot {
  orderId: string;
  orderType: OrderType;
  tableNo: string;
  deliveryInfo: DeliveryInfo;
  paymentMethod: PaymentMethod;
  itemCount: number;
  items: readonly CartItem[];
  subtotal: number;
  discount: number;
  voucherCode?: string;
  voucherLabel?: string;
  tax: number;
  total: number;
  changeDue: number | null;
  timestamp: string;
}

interface ThermalBillProps {
  orderId: string;
  orderType: OrderType;
  tableNo: string;
  deliveryInfo: DeliveryInfo;
  items: readonly CartItem[];
  subtotal: number;
  discount: number;
  voucherCode?: string;
  voucherLabel?: string;
  tax: number;
  total: number;
  paymentMethod?: PaymentMethod;
  changeDue?: number | null;
  timestamp: string;
}

function ThermalBill({
  orderId,
  orderType,
  tableNo,
  deliveryInfo,
  items,
  subtotal,
  discount,
  voucherCode,
  voucherLabel,
  tax,
  total,
  paymentMethod,
  changeDue,
  timestamp,
}: ThermalBillProps) {
  return (
    <div className="thermal-bill">
      <div className="thermal-header">
        <p className="thermal-brand">LOXIPOS KITCHEN</p>
        <p className="thermal-addr">No. 42 Galle Road, Colombo 03</p>
        <p className="thermal-addr">Tel: +94 11 234 5678</p>
      </div>

      <div className="thermal-divider" />

      <div className="thermal-meta">
        <div className="thermal-row">
          <span>Receipt</span>
          <strong>{orderId}</strong>
        </div>
        <div className="thermal-row">
          <span>Date</span>
          <span>{timestamp}</span>
        </div>
        <div className="thermal-row">
          <span>Order</span>
          <span>
            {orderType}
            {orderType === "Dine in" && tableNo ? ` (${tableNo})` : ""}
          </span>
        </div>
        <div className="thermal-row">
          <span>Cashier</span>
          <span>Cashier #01</span>
        </div>
        {paymentMethod && (
          <div className="thermal-row">
            <span>Payment</span>
            <strong>{paymentMethod} · PAID</strong>
          </div>
        )}
        {orderType === "Delivery" && deliveryInfo.name && (
          <div className="thermal-row">
            <span>Customer</span>
            <span>{deliveryInfo.name}</span>
          </div>
        )}
        {orderType === "Delivery" && deliveryInfo.phone && (
          <div className="thermal-row">
            <span>Phone</span>
            <span>{deliveryInfo.phone}</span>
          </div>
        )}
        {orderType === "Delivery" && deliveryInfo.address && (
          <div className="thermal-row">
            <span>Address</span>
            <span>{deliveryInfo.address}</span>
          </div>
        )}
      </div>

      <div className="thermal-divider" />

      <div className="thermal-table-head">
        <span>ITEM</span>
        <span>QTY</span>
        <span>AMOUNT</span>
      </div>

      <div className="thermal-items">
        {items.map(({ key, product, size, unitPrice, quantity }) => (
          <div className="thermal-item" key={key}>
            <div className="thermal-item-name">
              <strong>{product.name}</strong>
              {size && <span className="thermal-item-sub">Size: {size} · {formatLKR(unitPrice)}</span>}
            </div>
            <span className="thermal-item-qty">{quantity}</span>
            <span className="thermal-item-amt">{formatLKR(unitPrice * quantity)}</span>
          </div>
        ))}
      </div>

      <div className="thermal-divider" />

      <div className="thermal-totals">
        <div className="thermal-row">
          <span>Subtotal</span>
          <span>{formatLKR(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="thermal-row">
            <span>Discount{voucherCode ? ` (${voucherCode})` : ""}</span>
            <span>−{formatLKR(discount)}</span>
          </div>
        )}
        {voucherCode && voucherLabel && (
          <div className="thermal-row thermal-row--muted">
            <span>Promo Applied</span>
            <span>{voucherLabel}</span>
          </div>
        )}
        <div className="thermal-row">
          <span>Tax (5%)</span>
          <span>{formatLKR(tax)}</span>
        </div>
        <div className="thermal-row thermal-row--grand">
          <span>TOTAL</span>
          <span>{formatLKR(total)}</span>
        </div>
        {changeDue !== null && changeDue !== undefined && (
          <div className="thermal-row">
            <span>Change Due</span>
            <span>{formatLKR(changeDue)}</span>
          </div>
        )}
      </div>

      <div className="thermal-divider" />

      <div className="thermal-footer">
        <p>Thank you for dining with LoxiPOS!</p>
        <div className="thermal-barcode" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <p className="thermal-code">{orderId.replace("#", "")}</p>
      </div>
    </div>
  );
}

interface OrderPanelProps {
  orderId: string;
  items: readonly CartItem[];
  orderType: OrderType;
  tableNo: string;
  deliveryInfo: DeliveryInfo;
  discountRate: number;
  appliedVoucher: Voucher | null;
  summary: {
    count: number;
    subtotal: number;
    manualDiscount: number;
    voucherDiscount: number;
    discount: number;
    tax: number;
    total: number;
  };
  mobileOpen: boolean;
  placing: boolean;
  onCloseMobile: () => void;
  onOrderTypeChange: (type: OrderType) => void;
  onTableNoChange: (value: string) => void;
  onDeliveryChange: (field: keyof DeliveryInfo, value: string) => void;
  onDiscountChange: (rate: number) => void;
  onApplyVoucher: (code: string) => { ok: true; voucher: Voucher } | { ok: false; error: string };
  onRemoveVoucher: () => void;
  getTotalForProduct: (productId: number) => number;
  onIncrement: (product: Product, size?: ProductSize) => void;
  onDecrement: (key: string) => void;
  onClear: () => void;
  onProceed: (paymentMethod: PaymentMethod) => Promise<boolean>;
}

export function OrderPanel({
  orderId,
  items,
  orderType,
  tableNo,
  deliveryInfo,
  discountRate,
  appliedVoucher,
  summary,
  mobileOpen,
  placing,
  onCloseMobile,
  onOrderTypeChange,
  onTableNoChange,
  onDeliveryChange,
  onDiscountChange,
  onApplyVoucher,
  onRemoveVoucher,
  getTotalForProduct,
  onIncrement,
  onDecrement,
  onClear,
  onProceed,
}: OrderPanelProps) {
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [cashReceived, setCashReceived] = useState("");
  const [completedOrder, setCompletedOrder] = useState<CompletedOrderSnapshot | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [isCustomDiscount, setIsCustomDiscount] = useState(false);
  const [customDiscountText, setCustomDiscountText] = useState("");
  const [voucherInput, setVoucherInput] = useState("");
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [isCustomTable, setIsCustomTable] = useState(
    () => !(PRESET_TABLES as readonly string[]).includes(tableNo),
  );
  const customInputRef = useRef<HTMLInputElement>(null);
  const customDiscountRef = useRef<HTMLInputElement>(null);
  const deliveryNameRef = useRef<HTMLInputElement>(null);
  const deliveryPhoneRef = useRef<HTMLInputElement>(null);
  const deliveryAddressRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const discountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isCustomTable) {
      customInputRef.current?.focus();
    }
  }, [isCustomTable]);

  useEffect(() => {
    if (isCustomDiscount) {
      customDiscountRef.current?.focus();
    }
  }, [isCustomDiscount]);

  useEffect(() => {
    if (items.length === 0) {
      setIsCustomDiscount(false);
      setCustomDiscountText("");
      setDiscountOpen(false);
      setPromoOpen(false);
      setVoucherInput("");
      setVoucherError(null);
      setDeliveryError(null);
    }
  }, [items.length]);

  useEffect(() => {
    if (!dropdownOpen && !discountOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownOpen && dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (discountOpen && discountRef.current && !discountRef.current.contains(e.target as Node)) {
        setDiscountOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setDiscountOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdownOpen, discountOpen]);

  const handleDiscountSelect = (value: number | typeof CUSTOM_DISCOUNT_OPTION) => {
    setDiscountOpen(false);
    if (value === CUSTOM_DISCOUNT_OPTION) {
      setIsCustomDiscount(true);
      const pct = Math.round(discountRate * 100);
      setCustomDiscountText(pct > 0 ? String(pct) : "");
    } else {
      setIsCustomDiscount(false);
      setCustomDiscountText("");
      onDiscountChange(value);
    }
  };

  const handleCustomDiscountInput = (raw: string) => {
    setCustomDiscountText(raw);
    if (raw.trim() === "") {
      onDiscountChange(0);
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      const clamped = Math.min(100, Math.max(0, parsed));
      onDiscountChange(clamped / 100);
    }
  };

  const discountPctLabel = `${Math.round(discountRate * 100)}%`;

  const handleVoucherSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (empty || placing) return;
    const res = onApplyVoucher(voucherInput);
    if (res.ok) {
      setVoucherInput("");
      setVoucherError(null);
    } else {
      setVoucherError(res.error);
    }
  };

  const handleTableSelect = (value: string) => {
    setDropdownOpen(false);
    if (value === CUSTOM_TABLE_OPTION) {
      setIsCustomTable(true);
      if ((PRESET_TABLES as readonly string[]).includes(tableNo)) {
        onTableNoChange("");
      }
    } else {
      setIsCustomTable(false);
      onTableNoChange(value);
    }
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const handleProceedClick = () => {
    if (orderType === "Delivery") {
      if (!deliveryInfo.name.trim()) {
        setDeliveryError("Enter customer name, phone, and address for delivery");
        deliveryNameRef.current?.focus();
        return;
      }
      if (!deliveryInfo.phone.trim()) {
        setDeliveryError("Enter customer name, phone, and address for delivery");
        deliveryPhoneRef.current?.focus();
        return;
      }
      if (!deliveryInfo.address.trim()) {
        setDeliveryError("Enter customer name, phone, and address for delivery");
        deliveryAddressRef.current?.focus();
        return;
      }
    }
    setDeliveryError(null);
    setPaymentMethod(orderType === "Delivery" ? "COD" : "Cash");
    setCashReceived("");
    setCompletedOrder(null);
    setPaymentOpen(true);
  };

  const parsedCash = Number(cashReceived);
  const changeDue =
    paymentMethod === "Cash" && cashReceived.trim() !== "" && Number.isFinite(parsedCash)
      ? parsedCash - summary.total
      : null;

  const handleConfirmPayment = async () => {
    const timestamp = new Date().toLocaleString("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
    const snapshot: CompletedOrderSnapshot = {
      orderId,
      orderType,
      tableNo,
      deliveryInfo: { ...deliveryInfo },
      paymentMethod,
      itemCount: summary.count,
      items: items.map((i) => ({ ...i })),
      subtotal: summary.subtotal,
      discount: summary.discount,
      voucherCode: appliedVoucher?.code,
      voucherLabel: appliedVoucher?.label,
      tax: summary.tax,
      total: summary.total,
      changeDue: changeDue !== null && changeDue >= 0 ? changeDue : null,
      timestamp,
    };
    const ok = await onProceed(paymentMethod);
    if (ok) {
      setCompletedOrder(snapshot);
    }
  };

  const closePaymentModal = () => {
    if (placing) return;
    setPaymentOpen(false);
    setCompletedOrder(null);
  };

  const empty = items.length === 0;

  return (
    <>
      {mobileOpen && (
        <div
          className="order-backdrop is-open"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`order-panel order-panel-drawer${mobileOpen ? " is-open" : ""}`}
        aria-label="Current order"
      >
        <div className="order-meta-bar">
          <span className="order-meta-title">Current Order</span>
          <span className="order-id-pill num">{orderId}</span>
        </div>

        <div className="order-tabs" role="tablist" aria-label="Order type">
          {ORDER_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={orderType === type}
              className={`order-tab${orderType === type ? " is-active" : ""}`}
              onClick={() => onOrderTypeChange(type)}
            >
              {type}
            </button>
          ))}
        </div>

        {orderType === "Dine in" && (
          <div className="table-picker" ref={dropdownRef}>
            <div className="custom-select">
              <button
                type="button"
                id="order-table-select"
                className={`custom-select-trigger${dropdownOpen ? " is-open" : ""}`}
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                aria-label="Select table"
                onClick={() => setDropdownOpen((o) => !o)}
              >
                <span className="custom-select-value">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 10h16M6 10v9M18 10v9M9 6h6a2 2 0 0 1 2 2v2H7V8a2 2 0 0 1 2-2z" />
                  </svg>
                  <span>{isCustomTable ? (tableNo.trim() || "Custom table...") : tableNo}</span>
                </span>
                <svg
                  className={`custom-select-chevron${dropdownOpen ? " is-open" : ""}`}
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="custom-select-menu" role="listbox" aria-label="Tables">
                  {PRESET_TABLES.map((t) => {
                    const selected = !isCustomTable && tableNo === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`custom-select-option${selected ? " is-selected" : ""}`}
                        onClick={() => handleTableSelect(t)}
                      >
                        <span>{t}</span>
                        {selected && (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                  <div className="custom-select-divider" />
                  <button
                    type="button"
                    role="option"
                    aria-selected={isCustomTable}
                    className={`custom-select-option custom-select-option--custom${isCustomTable ? " is-selected" : ""}`}
                    onClick={() => handleTableSelect(CUSTOM_TABLE_OPTION)}
                  >
                    <span className="custom-select-value">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                      <span>Custom...</span>
                    </span>
                    {isCustomTable && (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                </div>
              )}
            </div>

            {isCustomTable && (
              <input
                ref={customInputRef}
                id="order-table-custom"
                name="tableCustom"
                className="input"
                type="text"
                aria-label="Custom table name or number"
                placeholder="Enter custom table (e.g. Rooftop B2)"
                value={tableNo}
                onChange={(e) => onTableNoChange(e.target.value)}
              />
            )}
          </div>
        )}

        {orderType === "Delivery" && (
          <div className="delivery-fields">
            <div className="delivery-row">
              <input
                ref={deliveryNameRef}
                id="delivery-name"
                name="deliveryName"
                className="input delivery-input"
                type="text"
                aria-label="Customer name"
                aria-invalid={deliveryError && !deliveryInfo.name.trim() ? true : undefined}
                placeholder="Customer name"
                value={deliveryInfo.name}
                disabled={placing}
                onChange={(e) => {
                  onDeliveryChange("name", e.target.value);
                  if (deliveryError) setDeliveryError(null);
                }}
              />
              <input
                ref={deliveryPhoneRef}
                id="delivery-phone"
                name="deliveryPhone"
                className="input delivery-input num"
                type="tel"
                aria-label="Phone number"
                aria-invalid={deliveryError && !deliveryInfo.phone.trim() ? true : undefined}
                placeholder="Phone (e.g. 077 123 4567)"
                value={deliveryInfo.phone}
                disabled={placing}
                onChange={(e) => {
                  onDeliveryChange("phone", e.target.value);
                  if (deliveryError) setDeliveryError(null);
                }}
              />
            </div>
            <input
              ref={deliveryAddressRef}
              id="delivery-address"
              name="deliveryAddress"
              className="input delivery-input"
              type="text"
              aria-label="Delivery address"
              aria-invalid={deliveryError && !deliveryInfo.address.trim() ? true : undefined}
              placeholder="Delivery address"
              value={deliveryInfo.address}
              disabled={placing}
              onChange={(e) => {
                onDeliveryChange("address", e.target.value);
                if (deliveryError) setDeliveryError(null);
              }}
            />
            {deliveryError && <p className="field-error">{deliveryError}</p>}
          </div>
        )}

        <div className="order-header">
          <h2>Items {summary.count > 0 ? `(${summary.count})` : ""}</h2>
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
            <button
              type="button"
              className="clear-btn"
              disabled={empty || placing}
              onClick={onClear}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
              </svg>
              Clear All
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--icon btn--sm sidebar-close"
              aria-label="Close order drawer"
              onClick={onCloseMobile}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="order-list">
          {empty ? (
            <div className="order-empty">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="17" cy="20" r="1.5" />
                <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.5L21 8H7" />
              </svg>
              <p>No items in order yet. Tap any dish to add it.</p>
            </div>
          ) : (
            items.map(({ key, product, size, unitPrice, quantity }) => (
              <div className="order-item" key={key}>
                <div className="order-item-top">
                  {product.image ? (
                    <img
                      className="order-thumb"
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />
                  ) : (
                    <span className="order-thumb food-fallback" aria-hidden="true" />
                  )}
                  <div className="order-item-info">
                    <p className="order-item-name">{product.name}</p>
                    <div className="order-item-meta">
                      <span className="order-item-cat">{product.category}</span>
                      {size && <span className="order-size-tag">{size}</span>}
                    </div>
                  </div>
                </div>
                <div className="order-item-bottom">
                  <span className="order-item-price">
                    {formatLKR(unitPrice * quantity)}
                  </span>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Decrease quantity of ${product.name}${size ? ` (${size})` : ""}`}
                      disabled={placing}
                      onClick={() => onDecrement(key)}
                    >
                      −
                    </button>
                    <span className="qty-val">{quantity}</span>
                    <button
                      type="button"
                      className="qty-btn qty-btn--plus"
                      aria-label={`Increase quantity of ${product.name}${size ? ` (${size})` : ""}`}
                      disabled={placing || getTotalForProduct(product.id) >= product.stock}
                      onClick={() => onIncrement(product, size)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="order-totals">
          <button
            type="button"
            className={`promo-toggle${promoOpen ? " is-open" : ""}`}
            aria-expanded={promoOpen}
            disabled={empty || placing}
            onClick={() => setPromoOpen((o) => !o)}
          >
            <span className="promo-toggle-left">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <circle cx="7" cy="7" r="1.2" />
              </svg>
              <span>Discount &amp; Voucher</span>
              {(discountRate > 0 || appliedVoucher) && (
                <span className="promo-active-tag num">
                  {[discountRate > 0 ? discountPctLabel : null, appliedVoucher?.code]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              )}
            </span>
            <svg
              className={`custom-select-chevron${promoOpen ? " is-open" : ""}`}
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {promoOpen && (
            <div className="promo-drawer">
              <div className="voucher-section">
                {appliedVoucher ? (
                  <div className="voucher-applied">
                    <div className="voucher-applied-info">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                        <circle cx="7" cy="7" r="1.2" />
                      </svg>
                      <span className="voucher-code">{appliedVoucher.code}</span>
                      <span className="voucher-label">{appliedVoucher.label}</span>
                    </div>
                    <button
                      type="button"
                      className="voucher-remove"
                      aria-label={`Remove voucher ${appliedVoucher.code}`}
                      disabled={placing}
                      onClick={onRemoveVoucher}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <form className="voucher-form" onSubmit={handleVoucherSubmit} noValidate>
                    <input
                      id="order-voucher-code"
                      name="voucherCode"
                      className="input voucher-input"
                      type="text"
                      autoComplete="off"
                      aria-label="Voucher code"
                      aria-invalid={voucherError ? true : undefined}
                      placeholder="Voucher code (e.g. LOXI10)"
                      value={voucherInput}
                      disabled={empty || placing}
                      onChange={(e) => {
                        setVoucherInput(e.target.value);
                        if (voucherError) setVoucherError(null);
                      }}
                    />
                    <Button
                      type="submit"
                      variant="secondary"
                      small
                      disabled={empty || placing || voucherInput.trim() === ""}
                    >
                      Apply
                    </Button>
                  </form>
                )}
                {voucherError && <p className="field-error">{voucherError}</p>}
              </div>

              <div className="discount-block" ref={discountRef}>
                <div className="discount-row">
                  <span className="total-line">Discount</span>
                  <div className="custom-select custom-select--compact">
                    <button
                      type="button"
                      id="order-discount-select"
                      className={`custom-select-trigger custom-select-trigger--sm${discountOpen ? " is-open" : ""}`}
                      aria-haspopup="listbox"
                      aria-expanded={discountOpen}
                      aria-label="Select discount percentage"
                      disabled={empty || placing}
                      onClick={() => setDiscountOpen((o) => !o)}
                    >
                      <span className="num">
                        {isCustomDiscount ? `Custom (${discountPctLabel})` : discountPctLabel}
                      </span>
                      <svg
                        className={`custom-select-chevron${discountOpen ? " is-open" : ""}`}
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>

                    {discountOpen && (
                      <div
                        className="custom-select-menu custom-select-menu--up"
                        role="listbox"
                        aria-label="Discount percentages"
                      >
                        {PRESET_DISCOUNTS.map((d) => {
                          const selected = !isCustomDiscount && discountRate === d.rate;
                          return (
                            <button
                              key={d.label}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              className={`custom-select-option${selected ? " is-selected" : ""}`}
                              onClick={() => handleDiscountSelect(d.rate)}
                            >
                              <span className="num">{d.label}</span>
                              {selected && (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M20 6L9 17l-5-5" />
                                </svg>
                              )}
                            </button>
                          );
                        })}
                        <div className="custom-select-divider" />
                        <button
                          type="button"
                          role="option"
                          aria-selected={isCustomDiscount}
                          className={`custom-select-option custom-select-option--custom${isCustomDiscount ? " is-selected" : ""}`}
                          onClick={() => handleDiscountSelect(CUSTOM_DISCOUNT_OPTION)}
                        >
                          <span className="custom-select-value">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                            <span>More...</span>
                          </span>
                          {isCustomDiscount && (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isCustomDiscount && !empty && (
                  <div className="custom-pct-wrap">
                    <input
                      ref={customDiscountRef}
                      id="order-discount-custom"
                      name="discountCustom"
                      className="input custom-pct-input num"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="100"
                      step="1"
                      aria-label="Custom discount percentage"
                      placeholder="Enter custom % (0–100)"
                      value={customDiscountText}
                      disabled={placing}
                      onChange={(e) => handleCustomDiscountInput(e.target.value)}
                    />
                    <span className="custom-pct-suffix" aria-hidden="true">
                      %
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="total-line">
            <span>Subtotal</span>
            <span>{formatLKR(summary.subtotal)}</span>
          </div>
          <div className="total-line">
            <span>Tax (5%)</span>
            <span>{formatLKR(summary.tax)}</span>
          </div>
          {summary.manualDiscount > 0 || !appliedVoucher ? (
            <div className="total-line">
              <span>Discount{discountRate > 0 ? ` (${discountPctLabel})` : ""}</span>
              <span>−{formatLKR(summary.manualDiscount)}</span>
            </div>
          ) : null}
          {appliedVoucher && (
            <div className="total-line total-line--voucher">
              <span>Voucher ({appliedVoucher.code})</span>
              <span>−{formatLKR(summary.voucherDiscount)}</span>
            </div>
          )}
          <div className="total-line total-line--grand">
            <span>Total</span>
            <span>{formatLKR(summary.total)}</span>
          </div>
        </div>

        <div className="order-actions">
          <Button
            variant="secondary"
            disabled={empty || placing}
            onClick={() => setReceiptOpen(true)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Receipt
          </Button>
          <Button
            variant="primary"
            disabled={empty}
            loading={placing}
            onClick={handleProceedClick}
          >
            Proceed
          </Button>
        </div>
      </aside>

      {paymentOpen && (
        <Modal
          title={completedOrder ? "Order Successful" : "Select Payment Method"}
          size="sm"
          dismissible={!placing}
          onClose={closePaymentModal}
          footer={
            completedOrder ? (
              <>
                <Button variant="secondary" onClick={() => window.print()}>
                  Print Receipt
                </Button>
                <Button variant="primary" onClick={closePaymentModal}>
                  New Order
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" disabled={placing} onClick={closePaymentModal}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  loading={placing}
                  disabled={changeDue !== null && changeDue < 0}
                  onClick={handleConfirmPayment}
                >
                  Complete Order
                </Button>
              </>
            )
          }
        >
          {completedOrder ? (
            <div className="order-success">
              <span className="order-success-icon" aria-hidden="true">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <h3>Order Placed Successfully</h3>
              <p className="order-success-sub">
                Sent to LoxiPOS Kitchen and inventory updated.
              </p>
              <div className="order-success-card">
                <div className="receipt-row">
                  <span>Order ID</span>
                  <strong>{completedOrder.orderId}</strong>
                </div>
                <div className="receipt-row">
                  <span>Order Type</span>
                  <strong>
                    {completedOrder.orderType}
                    {completedOrder.orderType === "Dine in" && completedOrder.tableNo
                      ? ` · ${completedOrder.tableNo}`
                      : ""}
                  </strong>
                </div>
                {completedOrder.orderType === "Delivery" && completedOrder.deliveryInfo.name && (
                  <div className="receipt-row">
                    <span>Recipient</span>
                    <strong>{completedOrder.deliveryInfo.name}</strong>
                  </div>
                )}
                <div className="receipt-row">
                  <span>Payment</span>
                  <strong>{completedOrder.paymentMethod}</strong>
                </div>
                <div className="receipt-row">
                  <span>Items</span>
                  <strong>{completedOrder.itemCount}</strong>
                </div>
                <div className="receipt-row order-success-total">
                  <span>Total Paid</span>
                  <strong>{formatLKR(completedOrder.total)}</strong>
                </div>
                {completedOrder.changeDue !== null && (
                  <div className="receipt-row">
                    <span>Change Due</span>
                    <strong>{formatLKR(completedOrder.changeDue)}</strong>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="payment-body">
              <div className="payment-summary">
                <span className="order-id-pill num">{orderId}</span>
                <strong className="num">{formatLKR(summary.total)}</strong>
              </div>

              <div className="payment-grid" role="radiogroup" aria-label="Payment method">
                {PAYMENT_OPTIONS.map((opt) => {
                  const selected = paymentMethod === opt.method;
                  return (
                    <button
                      key={opt.method}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`payment-option${selected ? " is-selected" : ""}`}
                      disabled={placing}
                      onClick={() => setPaymentMethod(opt.method)}
                    >
                      <span className="payment-icon" aria-hidden="true">
                        {opt.method === "Cash" ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="6" width="20" height="12" rx="2" />
                            <circle cx="12" cy="12" r="2.5" />
                            <path d="M6 12h.01M18 12h.01" />
                          </svg>
                        ) : opt.method === "Card" ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="5" width="20" height="14" rx="2" />
                            <path d="M2 10h20M6 15h4" />
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7v-7z" />
                            <circle cx="7.5" cy="18" r="1.5" />
                            <circle cx="17.5" cy="18" r="1.5" />
                          </svg>
                        )}
                      </span>
                      <span className="payment-text">
                        <strong>{opt.label}</strong>
                        <span>{opt.sub}</span>
                      </span>
                      <span className="payment-radio" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>

              <div className="payment-extra">
                {paymentMethod === "Cash" ? (
                  <div className="payment-cash-box">
                    <label className="field-label" htmlFor="cash-received">
                      Cash Received (optional)
                    </label>
                    <input
                      id="cash-received"
                      name="cashReceived"
                      className="input num"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="10"
                      placeholder={`e.g. ${Math.ceil(summary.total / 500) * 500}`}
                      value={cashReceived}
                      disabled={placing}
                      onChange={(e) => setCashReceived(e.target.value)}
                    />
                    {changeDue !== null && (
                      <p className={changeDue < 0 ? "field-error" : "payment-change num"}>
                        {changeDue < 0
                          ? `Short by ${formatLKR(Math.abs(changeDue))}`
                          : `Change due: ${formatLKR(changeDue)}`}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="payment-hint">
                    {paymentMethod === "Card"
                      ? "Ready for card tap, chip, or swipe on the POS terminal."
                      : "Rider will collect cash upon delivery at the customer's address."}
                  </div>
                )}
              </div>
            </div>
          )}
        </Modal>
      )}

      {completedOrder && (
        <div className="print-only">
          <ThermalBill
            orderId={completedOrder.orderId}
            orderType={completedOrder.orderType}
            tableNo={completedOrder.tableNo}
            deliveryInfo={completedOrder.deliveryInfo}
            items={completedOrder.items}
            subtotal={completedOrder.subtotal}
            discount={completedOrder.discount}
            voucherCode={completedOrder.voucherCode}
            voucherLabel={completedOrder.voucherLabel}
            tax={completedOrder.tax}
            total={completedOrder.total}
            paymentMethod={completedOrder.paymentMethod}
            changeDue={completedOrder.changeDue}
            timestamp={completedOrder.timestamp}
          />
        </div>
      )}

      {receiptOpen && (
        <Modal
          title="Bill Preview"
          size="sm"
          onClose={() => setReceiptOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setReceiptOpen(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => window.print()}
              >
                Print Bill
              </Button>
            </>
          }
        >
          <ThermalBill
            orderId={orderId}
            orderType={orderType}
            tableNo={tableNo}
            deliveryInfo={deliveryInfo}
            items={items}
            subtotal={summary.subtotal}
            discount={summary.discount}
            voucherCode={appliedVoucher?.code}
            voucherLabel={appliedVoucher?.label}
            tax={summary.tax}
            total={summary.total}
            timestamp={new Date().toLocaleString("en-LK", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          />
        </Modal>
      )}
    </>
  );
}

