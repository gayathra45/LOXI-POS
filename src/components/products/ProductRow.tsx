import type { Product } from "../../types/product";
import { Button } from "../ui/Button";
import type { ProductColumn } from "./ProductTable";

interface ProductRowProps {
  product: Product;
  columns: readonly ProductColumn[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductRow({ product, columns, onEdit, onDelete }: ProductRowProps) {
  return (
    <tr>
      {columns.map((col) => (
        <td
          key={col.key}
          className={[col.numeric && "is-numeric", col.className].filter(Boolean).join(" ") || undefined}
        >
          {col.render(product)}
        </td>
      ))}
      <td className="cell-actions">
        <Button variant="ghost" icon small aria-label={`Edit ${product.name}`} onClick={() => onEdit(product)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </Button>
        <Button
          variant="ghost"
          icon
          small
          className="is-danger"
          aria-label={`Delete ${product.name}`}
          onClick={() => onDelete(product)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" />
          </svg>
        </Button>
      </td>
    </tr>
  );
}

