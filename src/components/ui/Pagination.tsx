import { Button } from "./Button";
import { getPageItems } from "../../utils/productUtils";

interface PaginationProps {
  page: number;
  totalPages: number;
  from: number;
  to: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, from, to, totalItems, onPageChange }: PaginationProps) {
  return (
    <div className="pagination">
      <span className="num" aria-live="polite">
        {totalItems === 0 ? "No results" : `Showing ${from}–${to} of ${totalItems}`}
      </span>
      <nav className="pagination-controls" aria-label="Pagination">
        <Button variant="ghost" small onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          Previous
        </Button>
        {getPageItems(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              className={`page-btn${item === page ? " is-active" : ""}`}
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          ) : (
            <span key={item} className="page-ellipsis" aria-hidden="true">
              …
            </span>
          ),
        )}
        <Button variant="ghost" small onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
          Next
        </Button>
      </nav>
    </div>
  );
}

