import { useState } from "react";
import { PageHeader } from "../components/layout/PageHeader";
import { ProductFilters } from "../components/products/ProductFilters";
import { ProductModal } from "../components/products/ProductModal";
import { ProductTable } from "../components/products/ProductTable";
import { StatsCards } from "../components/products/StatsCards";
import { Button } from "../components/ui/Button";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { Pagination } from "../components/ui/Pagination";
import { Toast } from "../components/ui/Toast";
import { useProducts } from "../hooks/useProducts";
import { useToast } from "../hooks/useToast";
import type { Product, ProductInput } from "../types/product";

type ModalState = { mode: "closed" } | { mode: "create" } | { mode: "edit"; product: Product };

export function ProductsPage() {
  const products = useProducts();
  const toast = useToast();
  const [modal, setModal] = useState<ModalState>({ mode: "closed" });
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { slice, loading, error, filters, filtersActive } = products;

  const handleSave = async (input: ProductInput) => {
    if (modal.mode === "edit") {
      await products.update(modal.product.id, input);
      toast.success("Product updated");
    } else {
      await products.create(input);
      toast.success("Product added");
    }
    setModal({ mode: "closed" });
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await products.remove(toDelete.id);
      toast.success("Product deleted");
      setToDelete(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setDeleting(false);
    }
  };

  const showEmpty = !loading && !error && slice.totalItems === 0;

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Manage your catalog, pricing and stock levels."
        actions={
          <Button variant="primary" onClick={() => setModal({ mode: "create" })}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add Product
          </Button>
        }
      />

      <StatsCards stats={products.stats} />

      <ProductFilters
        filters={filters}
        active={filtersActive}
        onSearchChange={products.setSearch}
        onCategoryChange={products.setCategory}
        onStatusChange={products.setStatus}
        onClear={products.clearFilters}
      />

      {error && <ErrorBanner message={error} onRetry={products.reload} />}

      {!error && (
        <section className="table-card" aria-label="Products">
          {showEmpty ? (
            filtersActive ? (
              <EmptyState
                title="No products found"
                description="Nothing matches your current search or filters."
                action={<Button onClick={products.clearFilters}>Clear filters</Button>}
              />
            ) : (
              <EmptyState
                title="Add your first product"
                description="Your catalog is empty. Add a product to get started."
                action={
                  <Button variant="primary" onClick={() => setModal({ mode: "create" })}>
                    Add your first product
                  </Button>
                }
              />
            )
          ) : (
            <>
              <ProductTable
                products={slice.items}
                loading={loading}
                onEdit={(product) => setModal({ mode: "edit", product })}
                onDelete={setToDelete}
              />
              {!loading && (
                <Pagination
                  page={slice.page}
                  totalPages={slice.totalPages}
                  from={slice.from}
                  to={slice.to}
                  totalItems={slice.totalItems}
                  onPageChange={products.setPage}
                />
              )}
            </>
          )}
        </section>
      )}

      {modal.mode !== "closed" && (
        <ProductModal
          product={modal.mode === "edit" ? modal.product : null}
          existingProducts={products.catalog}
          onSave={handleSave}
          onFailure={toast.error}
          onClose={() => setModal({ mode: "closed" })}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete product"
          message={`Delete ${toDelete.name}? This cannot be undone.`}
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}

      <Toast toasts={toast.toasts} onDismiss={toast.dismiss} />
    </>
  );
}

