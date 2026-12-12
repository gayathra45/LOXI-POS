import { useEffect, useState } from "react";
import { PageHeader } from "../components/layout/PageHeader";
import type { ActiveView } from "../components/layout/Sidebar";
import { OrderPanel } from "../components/pos/OrderPanel";
import { PosOrderView } from "../components/pos/PosOrderView";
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
import type { useCart } from "../hooks/useCart";
import { useProducts } from "../hooks/useProducts";
import type { Theme } from "../hooks/useTheme";
import { useToast } from "../hooks/useToast";
import type { Product, ProductInput } from "../types/product";
import { formatLKR } from "../utils/format";

type ModalState = { mode: "closed" } | { mode: "create" } | { mode: "edit"; product: Product };

interface ProductsPageProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  theme: Theme;
  onToggleTheme: () => void;
  cart: ReturnType<typeof useCart>;
}

export function ProductsPage({
  activeView,
  onSelectView,
  theme,
  onToggleTheme,
  cart,
}: ProductsPageProps) {
  const products = useProducts();
  const toast = useToast();
  const [modal, setModal] = useState<ModalState>({ mode: "closed" });
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const { slice, loading, error, filters, filtersActive } = products;

  useEffect(() => {
    if (products.catalog.length > 0) {
      cart.syncCatalog(products.catalog);
    }
  }, [products.catalog, cart.syncCatalog]);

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

  const handleProceedOrder = async () => {
    if (cart.items.length === 0) return;
    setPlacingOrder(true);
    try {
      const totalsByProduct = new Map<number, number>();
      for (const item of cart.items) {
        totalsByProduct.set(
          item.product.id,
          (totalsByProduct.get(item.product.id) ?? 0) + item.quantity,
        );
      }
      const placedId = cart.orderId;
      await products.checkout(
        Array.from(totalsByProduct, ([productId, quantity]) => ({ productId, quantity })),
      );
      cart.completeOrder();
      setMobileCartOpen(false);
      toast.success(`Order ${placedId} placed (${cart.orderType})`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not place order");
    } finally {
      setPlacingOrder(false);
    }
  };

  const showEmpty = !loading && !error && slice.totalItems === 0;

  return (
    <div className={`workspace${activeView === "pos" ? " workspace--pos" : ""}`}>
      <div className="workspace-primary">
        <header className="topbar">
          <div className="topbar-profile">
            <span className="avatar" aria-hidden="true">
              LP
            </span>
            <div className="profile-meta">
              <p className="profile-name">LoxiPOS Kitchen</p>
              <p className="profile-sub">Cashier #01 · Colombo</p>
            </div>
          </div>

          <div className="topbar-center">
            <div className="search search--pill">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" />
              </svg>
              <input
                id="global-search"
                name="globalSearch"
                className="input"
                type="search"
                aria-label="Search menu items by name or SKU"
                placeholder="Search dish by name or SKU..."
                value={filters.search}
                onChange={(e) => products.setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="topbar-actions">
            <div className="mode-tabs" role="tablist" aria-label="Workspace view">
              <button
                type="button"
                role="tab"
                aria-selected={activeView === "pos"}
                className={`mode-tab${activeView === "pos" ? " is-active" : ""}`}
                onClick={() => onSelectView("pos")}
              >
                POS Order
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === "products"}
                className={`mode-tab${activeView === "products" ? " is-active" : ""}`}
                onClick={() => onSelectView("products")}
              >
                Products
              </button>
            </div>

            <button
              type="button"
              className="theme-toggle"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              onClick={onToggleTheme}
            >
              {theme === "dark" ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                </svg>
              )}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </header>

        <main className="main">
          {error && <ErrorBanner message={error} onRetry={products.reload} />}

          {activeView === "pos" ? (
            !error && (
              <PosOrderView
                products={products.filtered}
                selectedCategory={filters.category}
                loading={loading}
                filtersActive={filtersActive}
                getQuantity={cart.getQuantity}
                getTotalForProduct={cart.getTotalForProduct}
                onSelectCategory={products.setCategory}
                onClearFilters={products.clearFilters}
                onAdd={cart.addItem}
                onDecrement={cart.decrementItem}
              />
            )
          ) : (
            <>
              <PageHeader
                title="Menu & Products"
                subtitle="Manage dishes, LKR pricing, stock levels, and availability."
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
                        description="Your menu catalog is empty. Add a dish to get started."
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
            </>
          )}
        </main>
      </div>

      {activeView === "pos" && !error && (
        <>
          <OrderPanel
            orderId={cart.orderId}
            items={cart.items}
            orderType={cart.orderType}
            tableNo={cart.tableNo}
            deliveryInfo={cart.deliveryInfo}
            discountRate={cart.discountRate}
            appliedVoucher={cart.appliedVoucher}
            summary={cart.summary}
            mobileOpen={mobileCartOpen}
            placing={placingOrder}
            onCloseMobile={() => setMobileCartOpen(false)}
            onOrderTypeChange={cart.setOrderType}
            onTableNoChange={cart.setTableNo}
            onDeliveryChange={cart.updateDeliveryField}
            onDiscountChange={cart.setDiscountRate}
            onApplyVoucher={cart.applyVoucher}
            onRemoveVoucher={cart.removeVoucher}
            getTotalForProduct={cart.getTotalForProduct}
            onIncrement={cart.addItem}
            onDecrement={cart.decrementItem}
            onClear={cart.clearCart}
            onProceed={handleProceedOrder}
          />

          <button
            type="button"
            className="mobile-cart-bar"
            aria-label="Open current order"
            onClick={() => setMobileCartOpen(true)}
          >
            <span>
              View Order ({cart.summary.count}{" "}
              {cart.summary.count === 1 ? "item" : "items"})
            </span>
            <span className="num">{formatLKR(cart.summary.total)}</span>
          </button>
        </>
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
    </div>
  );
}
