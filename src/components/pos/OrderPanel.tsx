import { useEffect, useState } from "react";
import type { CartItem, OrderType, Product } from "../../types/product";
import { formatLKR } from "../../utils/format";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

const ORDER_TYPES: readonly OrderType[] = ["Take away", "Dine in", "Delivery"];
const DISCOUNTS = [
  { label: "0%", rate: 0 },
  { label: "5%", rate: 0.05 },
  { label: "10%", rate: 0.1 },
] as const;

interface OrderPanelProps {
  items: readonly CartItem[];
  orderType: OrderType;
  tableNo: string;
  discountRate: number;
  summary: {
    count: number;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
  };
  mobileOpen: boolean;
  placing: boolean;
  onCloseMobile: () => void;
  onOrderTypeChange: (type: OrderType) => void;
  onTableNoChange: (value: string) => void;
  onDiscountChange: (rate: number) => void;
  onIncrement: (product: Product) => void;
  onDecrement: (productId: number) => void;
  onClear: () => void;
  onProceed: () => Promise<void>;
}

export function OrderPanel({
  items,
  orderType,
  tableNo,
  discountRate,
  summary,
  mobileOpen,
  placing,
  onCloseMobile,
  onOrderTypeChange,
  onTableNoChange,
  onDiscountChange,
  onIncrement,
  onDecrement,
  onClear,
  onProceed,
}: OrderPanelProps) {
  const [receiptOpen, setReceiptOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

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
          <input
            id="order-table"
            name="tableNo"
            className="input"
            type="text"
            aria-label="Table number"
            placeholder="Table number (e.g. Table 04)"
            value={tableNo}
            onChange={(e) => onTableNoChange(e.target.value)}
          />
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
            items.map(({ product, quantity }) => (
              <div className="order-item" key={product.id}>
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
                    <p className="order-item-cat">
                      {product.category} · {product.sku}
                    </p>
                  </div>
                </div>
                <div className="order-item-bottom">
                  <span className="order-item-price">
                    {formatLKR(product.price * quantity)}
                  </span>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Decrease quantity of ${product.name}`}
                      disabled={placing}
                      onClick={() => onDecrement(product.id)}
                    >
                      −
                    </button>
                    <span className="qty-val">{quantity}</span>
                    <button
                      type="button"
                      className="qty-btn qty-btn--plus"
                      aria-label={`Increase quantity of ${product.name}`}
                      disabled={placing || quantity >= product.stock}
                      onClick={() => onIncrement(product)}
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
          <div className="discount-row">
            <span className="total-line">Discount</span>
            <div className="discount-pills" role="group" aria-label="Discount rate">
              {DISCOUNTS.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  className={`discount-pill${discountRate === d.rate ? " is-active" : ""}`}
                  disabled={empty || placing}
                  onClick={() => onDiscountChange(d.rate)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="total-line">
            <span>Subtotal</span>
            <span>{formatLKR(summary.subtotal)}</span>
          </div>
          <div className="total-line">
            <span>Tax (5%)</span>
            <span>{formatLKR(summary.tax)}</span>
          </div>
          <div className="total-line">
            <span>Discount</span>
            <span>−{formatLKR(summary.discount)}</span>
          </div>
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
            onClick={onProceed}
          >
            Proceed
          </Button>
        </div>
      </aside>

      {receiptOpen && (
        <Modal
          title="Order Receipt"
          size="sm"
          onClose={() => setReceiptOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setReceiptOpen(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  window.print();
                  setReceiptOpen(false);
                }}
              >
                Print
              </Button>
            </>
          }
        >
          <div className="receipt">
            <div className="receipt-head">
              <h3>LoxiPOS Kitchen</h3>
              <p>
                {orderType}
                {orderType === "Dine in" && tableNo ? ` · ${tableNo}` : ""}
              </p>
            </div>
            <div className="receipt-items">
              {items.map(({ product, quantity }) => (
                <div className="receipt-row" key={product.id}>
                  <span>
                    {quantity}× {product.name}
                  </span>
                  <span>{formatLKR(product.price * quantity)}</span>
                </div>
              ))}
            </div>
            <div className="order-totals">
              <div className="total-line">
                <span>Subtotal</span>
                <span>{formatLKR(summary.subtotal)}</span>
              </div>
              <div className="total-line">
                <span>Tax (5%)</span>
                <span>{formatLKR(summary.tax)}</span>
              </div>
              <div className="total-line">
                <span>Discount</span>
                <span>−{formatLKR(summary.discount)}</span>
              </div>
              <div className="total-line total-line--grand">
                <span>Total</span>
                <span>{formatLKR(summary.total)}</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

