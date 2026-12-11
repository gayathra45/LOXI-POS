import { CATEGORIES, type ProductStatus } from "../../types/product";
import type { ProductFilterState } from "../../utils/productUtils";
import { Button } from "../ui/Button";

interface ProductFiltersProps {
  filters: ProductFilterState;
  active: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: "" | ProductStatus) => void;
  onClear: () => void;
}

export function ProductFilters({
  filters,
  active,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onClear,
}: ProductFiltersProps) {
  return (
    <div className="filters" role="search">
      <div className="search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          id="product-search"
          name="search"
          className="input"
          type="search"
          aria-label="Search products by name or SKU"
          placeholder="Search by name or SKU"
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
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

