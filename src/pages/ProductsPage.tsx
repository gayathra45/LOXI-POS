import { useEffect, useState } from "react";
import type { ActiveView } from "../components/layout/Sidebar";
import { OrderPanel } from "../components/pos/OrderPanel";
import { PosOrderView } from "../components/pos/PosOrderView";
import { ProductFilters } from "../components/products/ProductFilters";
import { ProductModal } from "../components/products/ProductModal";
import { ProductTable } from "../components/products/ProductTable";
import { StatsCards } from "../components/products/StatsCards";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { Modal } from "../components/ui/Modal";
import { Pagination } from "../components/ui/Pagination";
import { Toast } from "../components/ui/Toast";
import type { useCart } from "../hooks/useCart";
import { useProducts } from "../hooks/useProducts";
import { useToast } from "../hooks/useToast";
import type { PaymentMethod, Product, ProductInput } from "../types/product";
import { formatLKR } from "../utils/format";
import { getStockLevel } from "../utils/productUtils";

type ModalState = { mode: "closed" } | { mode: "create" } | { mode: "edit"; product: Product };

interface ProductsPageProps {
  activeView: ActiveView;
  cart: ReturnType<typeof useCart>;
}

export function ProductsPage({
  activeView,
  cart,
}: ProductsPageProps) {
  const products = useProducts();
  const toast = useToast();
  const [modal, setModal] = useState<ModalState>({ mode: "closed" });
  const [viewing, setViewing] = useState<Product | null>(null);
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

  const handleProceedOrder = async (paymentMethod: PaymentMethod): Promise<boolean> => {
    if (cart.items.length === 0) return false;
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
      toast.success(`Order ${placedId} paid via ${paymentMethod}`);
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not place order");
      return false;
    } finally {
      setPlacingOrder(false);
    }
  };

  const showEmpty = !loading && !error && slice.totalItems === 0;

  return (
    <div className={`workspace${activeView === "pos" ? " workspace--pos" : ""}`}>
      <div className="workspace-primary">
        <header className="topbar">
          <div className="topbar-search">
            <div className="search search--pill search--icon-right">
              <input
                id="global-search"
                name="globalSearch"
                className="input"
                type="search"
                aria-label="Search dish, category or SKU"
                placeholder="Search dish, category or SKU"
                value={filters.search}
                onChange={(e) => products.setSearch(e.target.value)}
              />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" />
              </svg>
            </div>
          </div>

          <div className="topbar-right">
            <div className="topbar-profile">
              <span className="avatar" aria-hidden="true">
                LP
              </span>
              <div className="profile-meta">
                <p className="profile-name">LoxiPOS Kitchen</p>
                <p className="profile-sub">Cashier #01</p>
              </div>
            </div>
          </div>
        </header>

        <main className="main">
          {error && <ErrorBanner message={error} onRetry={products.reload} />}

          {activeView === "pos" ? (
            !error && (
              <PosOrderView
                products={products.filtered}
                catalog={products.catalog}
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
              <StatsCards
                stats={products.stats}
                activeKey={
                  filters.lowStockOnly
                    ? "lowStock"
                    : filters.status === "Active"
                      ? "active"
                      : filters.status === ""
                        ? "total"
                        : null
                }
                onSelect={products.selectStatFilter}
              />

              <ProductFilters
                filters={filters}
                active={filtersActive}
                onCategoryChange={products.setCategory}
                onStatusChange={products.setStatus}
                onClear={products.clearFilters}
                action={
                  <Button variant="primary" onClick={() => setModal({ mode: "create" })}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    Add Product
                  </Button>
                }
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
                        onView={setViewing}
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

      {viewing && (
        <Modal
          title="Product Details"
          onClose={() => setViewing(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setViewing(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  setModal({ mode: "edit", product: target });
                }}
              >
                Edit Product
              </Button>
            </>
          }
        >
          <div className="detail-view">
            <div className="detail-hero">
              {viewing.image ? (
                <img src={viewing.image} alt={viewing.name} />
              ) : (
                <div className="food-fallback" aria-hidden="true">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 11h18M5 11a7 7 0 0 1 14 0M12 4v2M4 15h16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
                  </svg>
                </div>
              )}
              <div className="detail-hero-badges">
                <span className="food-sku-tag">{viewing.sku}</span>
                <Badge tone={viewing.status === "Active" ? "success" : "neutral"} dot>
                  {viewing.status}
                </Badge>
              </div>
            </div>

            <div className="detail-head">
              <div>
                <h3>{viewing.name}</h3>
                <span className="cat-chip">{viewing.category}</span>
              </div>
              <strong className="detail-price num">{formatLKR(viewing.price)}</strong>
            </div>

            {viewing.description && <p className="detail-desc">{viewing.description}</p>}

            <div className="detail-grid">
              <div className="detail-stat">
                <span className="detail-stat-label">SKU</span>
                <strong className="num">{viewing.sku}</strong>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Stock Level</span>
                <div className="detail-stock-val">
                  <strong className="num">{viewing.stock} units</strong>
                  {getStockLevel(viewing.stock) === "out" && (
                    <Badge tone="danger">Out of Stock</Badge>
                  )}
                  {getStockLevel(viewing.stock) === "low" && (
                    <Badge tone="warning">Low Stock</Badge>
                  )}
                </div>
              </div>
            </div>

            {viewing.sizes && viewing.sizes.length > 0 && (
              <div className="detail-sizes">
                <span className="detail-stat-label">Available Sizes</span>
                <div className="detail-size-cards">
                  {viewing.sizes.map((s) => (
                    <div className="detail-size-card" key={s.size}>
                      <span>{s.size}</span>
                      <strong className="num">{formatLKR(s.price)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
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
