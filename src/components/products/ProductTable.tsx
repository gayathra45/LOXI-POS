import type { ReactNode } from "react";
import type { Product } from "../../types/product";
import { formatLKR } from "../../utils/format";
import { getStockLevel } from "../../utils/productUtils";
import { Badge } from "../ui/Badge";
import { Skeleton } from "../ui/Skeleton";
import { ProductRow } from "./ProductRow";

export interface ProductColumn {
  key: string;
  header: string;
  numeric?: boolean;
  className?: string;
  render: (product: Product) => ReactNode;
}

/** Add a new column here (plus the type + data) to show a new field. */
export const PRODUCT_COLUMNS: readonly ProductColumn[] = [
  {
    key: "name",
    header: "Product",
    render: (p) => (
      <div className="product-cell">
        {p.image ? (
          <img className="product-thumb" src={p.image} alt="" loading="lazy" />
        ) : (
          <span className="product-thumb food-fallback" aria-hidden="true" />
        )}
        <div className="product-cell-info">
          <span className="product-cell-name">{p.name}</span>
          {p.description && <span className="product-cell-desc">{p.description}</span>}
        </div>
      </div>
    ),
  },
  {
    key: "sku",
    header: "SKU",
    render: (p) => <span className="sku-pill num">{p.sku}</span>,
  },
  {
    key: "category",
    header: "Category",
    render: (p) => <span className="cat-chip">{p.category}</span>,
  },
  {
    key: "price",
    header: "Price",
    numeric: true,
    className: "cell-price",
    render: (p) => (
      <div className="price-cell">
        <span>{formatLKR(p.price)}</span>
        {p.sizes && p.sizes.length > 0 && (
          <span className="price-sizes-hint">{p.sizes.length} sizes</span>
        )}
      </div>
    ),
  },
  {
    key: "stock",
    header: "Stock",
    numeric: true,
    render: (p) => {
      const level = getStockLevel(p.stock);
      return (
        <span className="stock-cell">
          {level === "out" && <Badge tone="danger">Out of Stock</Badge>}
          {level === "low" && <Badge tone="warning">Low Stock</Badge>}
          <span className="stock-num">{p.stock}</span>
        </span>
      );
    },
  },
  {
    key: "status",
    header: "Status",
    render: (p) => (
      <Badge tone={p.status === "Active" ? "success" : "neutral"} dot>
        {p.status}
      </Badge>
    ),
  },
];

const SKELETON_ROWS = 10;

interface ProductTableProps {
  products: readonly Product[];
  loading: boolean;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductTable({ products, loading, onView, onEdit, onDelete }: ProductTableProps) {
  return (
    <div className="table-wrap">
      <table className="table" aria-busy={loading}>
        <thead>
          <tr>
            {PRODUCT_COLUMNS.map((col) => (
              <th key={col.key} scope="col" className={col.numeric ? "is-numeric" : undefined}>
                {col.header}
              </th>
            ))}
            <th scope="col" className="cell-actions">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: SKELETON_ROWS }, (_, i) => (
                <tr key={i}>
                  {PRODUCT_COLUMNS.map((col) => (
                    <td key={col.key}>
                      <Skeleton width={col.numeric ? "60%" : "80%"} />
                    </td>
                  ))}
                  <td>
                    <Skeleton width="5.5rem" />
                  </td>
                </tr>
              ))
            : products.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  columns={PRODUCT_COLUMNS}
                  onView={onView}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
        </tbody>
      </table>
    </div>
  );
}
