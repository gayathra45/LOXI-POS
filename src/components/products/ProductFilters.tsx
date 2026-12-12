import { useEffect, useRef, useState, type ReactNode } from "react";
import { CATEGORIES, type ProductStatus } from "../../types/product";
import type { ProductFilterState } from "../../utils/productUtils";
import { Button } from "../ui/Button";

interface FilterDropdownOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  id: string;
  ariaLabel: string;
  value: string;
  options: readonly FilterDropdownOption[];
  onChange: (value: string) => void;
}

function FilterDropdown({ id, ariaLabel, value, options, onChange }: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activeOption = options.find((o) => o.value === value) ?? options[0];

  return (
    <div className="custom-select filter-select" ref={rootRef}>
      <button
        type="button"
        id={id}
        className={`custom-select-trigger${open ? " is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="custom-select-value">{activeOption.label}</span>
        <svg
          className={`custom-select-chevron${open ? " is-open" : ""}`}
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

      {open && (
        <div className="custom-select-menu" role="listbox" aria-label={ariaLabel}>
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.label}
                type="button"
                role="option"
                aria-selected={selected}
                className={`custom-select-option${selected ? " is-selected" : ""}`}
                onClick={() => {
                  setOpen(false);
                  onChange(opt.value);
                }}
              >
                <span>{opt.label}</span>
                {selected && (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const CATEGORY_OPTIONS: readonly FilterDropdownOption[] = [
  { value: "", label: "All categories" },
  ...CATEGORIES.map((c) => ({ value: c, label: c })),
];

const STATUS_OPTIONS: readonly FilterDropdownOption[] = [
  { value: "", label: "All statuses" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

interface ProductFiltersProps {
  filters: ProductFilterState;
  active: boolean;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: "" | ProductStatus) => void;
  onClear: () => void;
  action?: ReactNode;
}

export function ProductFilters({
  filters,
  active,
  onCategoryChange,
  onStatusChange,
  onClear,
  action,
}: ProductFiltersProps) {
  return (
    <div className="filters" role="search" aria-label="Filter products">
      <div className="filters-left">
        <FilterDropdown
          id="product-category"
          ariaLabel="Filter by category"
          value={filters.category}
          options={CATEGORY_OPTIONS}
          onChange={onCategoryChange}
        />
        <FilterDropdown
          id="product-status"
          ariaLabel="Filter by status"
          value={filters.status}
          options={STATUS_OPTIONS}
          onChange={(v) => onStatusChange(v as "" | ProductStatus)}
        />
        {active && (
          <Button variant="ghost" onClick={onClear}>
            Clear filters
          </Button>
        )}
      </div>
      {action && <div className="filters-action">{action}</div>}
    </div>
  );
}
