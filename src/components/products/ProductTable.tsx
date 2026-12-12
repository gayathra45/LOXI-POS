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
    className: "cell-strong",
    render: (p) => (
      <div className="product-cell">
        {p.image ? (
          <img className="product-thumb" src={p.image} alt="" loading="lazy" />
        ) : (
          <span className="product-thumb food-fallback" aria-hidden="true" />
        )}
        <span>{p.name}</span>
      </div>
    ),
  },
  { key: "sku", header: "SKU", className: "is-mono", render: (p) => p.sku },
  { key: "category", header: "Category", render: (p) => p.category },
  { key: "price", header: "Price", numeric: true, render: (p) => formatLKR(p.price) },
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
          <span>{p.stock}</span>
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
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductTable({ products, loading, onEdit, onDelete }: ProductTableProps) {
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
              <span className="sr-only">Actions</span>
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
                    <Skeleton width="3.5rem" />
                  </td>
                </tr>
              ))
            : products.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  columns={PRODUCT_COLUMNS}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
        </tbody>
      </table>
    </div>
  );
}

