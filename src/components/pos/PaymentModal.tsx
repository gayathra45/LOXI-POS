import { useState } from "react";
import type { CartItem, DeliveryInfo, OrderType, PaymentMethod } from "../../types/product";
import { formatLKR } from "../../utils/format";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { ThermalBill } from "./ThermalBill";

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

interface PaymentModalProps {
  orderId: string;
  orderType: OrderType;
  tableNo: string;
  deliveryInfo: DeliveryInfo;
  items: readonly CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  voucherCode?: string;
  voucherLabel?: string;
  tax: number;
  total: number;
  placing: boolean;
  onConfirm: (paymentMethod: PaymentMethod) => Promise<boolean>;
  onClose: () => void;
}

export function PaymentModal({
  orderId,
  orderType,
  tableNo,
  deliveryInfo,
  items,
  itemCount,
  subtotal,
  discount,
  voucherCode,
  voucherLabel,
  tax,
  total,
  placing,
  onConfirm,
  onClose,
}: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(() =>
    orderType === "Delivery" ? "COD" : "Cash",
  );
  const [cashReceived, setCashReceived] = useState("");
  const [completedOrder, setCompletedOrder] = useState<CompletedOrderSnapshot | null>(null);

  const parsedCash = Number(cashReceived);
  const changeDue =
    paymentMethod === "Cash" && cashReceived.trim() !== "" && Number.isFinite(parsedCash)
      ? parsedCash - total
      : null;

  const handleConfirm = async () => {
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
      itemCount,
      items: items.map((i) => ({ ...i })),
      subtotal,
      discount,
      voucherCode,
      voucherLabel,
      tax,
      total,
      changeDue: changeDue !== null && changeDue >= 0 ? changeDue : null,
      timestamp,
    };
    const ok = await onConfirm(paymentMethod);
    if (ok) {
      setCompletedOrder(snapshot);
    }
  };

  return (
    <>
      <Modal
        title={completedOrder ? "Order Successful" : "Select Payment Method"}
        size="sm"
        dismissible={!placing}
        onClose={onClose}
        footer={
          completedOrder ? (
            <>
              <Button variant="secondary" onClick={() => window.print()}>
                Print Receipt
              </Button>
              <Button variant="primary" onClick={onClose}>
                New Order
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" disabled={placing} onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                loading={placing}
                disabled={changeDue !== null && changeDue < 0}
                onClick={handleConfirm}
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
              <strong className="num">{formatLKR(total)}</strong>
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
                    placeholder={`e.g. ${Math.ceil(total / 500) * 500}`}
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
    </>
  );
}

