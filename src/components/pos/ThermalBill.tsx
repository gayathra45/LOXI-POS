import type { CartItem, DeliveryInfo, OrderType, PaymentMethod } from "../../types/product";
import { formatLKR } from "../../utils/format";

export interface ThermalBillProps {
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

export function ThermalBill({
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
              {size && (
                <span className="thermal-item-sub">
                  Size: {size} · {formatLKR(unitPrice)}
                </span>
              )}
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
        <p className="thermal-code">Please come again</p>
      </div>
    </div>
  );
}

