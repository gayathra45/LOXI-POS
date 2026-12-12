import { CATEGORIES, type ProductStatus } from "../../types/product";
import type { ProductFilterState } from "../../utils/productUtils";
import { Button } from "../ui/Button";

interface ProductFiltersProps {
  filters: ProductFilterState;
  active: boolean;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: "" | ProductStatus) => void;
  onClear: () => void;
}

export function ProductFilters({
  filters,
  active,
  onCategoryChange,
  onStatusChange,
  onClear,
}: ProductFiltersProps) {
  return (
    <div className="filters" role="search" aria-label="Filter products">
      <select
        id="product-category"
        name="category"
        className="select"
        aria-label="Filter by category"
        value={filters.category}
        onChange={(e) => onCategoryChange(e.target.value)}
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        id="product-status"
        name="status"
        className="select"
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) => onStatusChange(e.target.value as "" | ProductStatus)}
      >
        <option value="">All statuses</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>
      {active && (
        <Button variant="ghost" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
