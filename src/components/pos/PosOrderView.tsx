import { useState } from "react";
import { CATEGORIES, type Product } from "../../types/product";
import { formatLKR } from "../../utils/format";
import { getStockLevel } from "../../utils/productUtils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";

const CATEGORY_EMOJI: Record<string, string> = {
  "": "🍽️",
  Pizza: "🍕",
  Burgers: "🍔",
  "Hot Drinks": "☕",
  "Cold Drinks": "🧋",
  Desserts: "🍰",
  Sides: "🍟",
};

interface FoodCardProps {
  product: Product;
  quantity: number;
  onAdd: (product: Product) => void;
  onDecrement: (productId: number) => void;
}

function FoodCard({ product, quantity, onAdd, onDecrement }: FoodCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const stockLevel = getStockLevel(product.stock);
  const unavailable = product.stock === 0 || product.status !== "Active";

  return (
    <article className={`food-card${unavailable ? " is-unavailable" : ""}`}>
      <div className="food-media">
        {product.image && !imgFailed ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="food-fallback" aria-hidden="true">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11h18M5 11a7 7 0 0 1 14 0M12 4v2M4 15h16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
            </svg>
          </div>
        )}
        <div className="food-badges">
          <span className="food-sku-tag">{product.sku}</span>
          {product.status === "Inactive" ? (
            <Badge tone="neutral">Inactive</Badge>
          ) : stockLevel === "out" ? (
            <Badge tone="danger">Out of Stock</Badge>
          ) : stockLevel === "low" ? (
            <Badge tone="warning">Only {product.stock} left</Badge>
          ) : null}
        </div>
      </div>

      <div className="food-body">
        <h3 className="food-title">{product.name}</h3>
        <p className="food-desc">
          {product.description ?? `${product.category} item · Ready to serve fresh from LoxiPOS Kitchen.`}
        </p>
        <div className="food-footer">
          <span className="food-price">{formatLKR(product.price)}</span>
          {quantity > 0 ? (
            <div className="qty-stepper">
              <button
                type="button"
                className="qty-btn"
                aria-label={`Remove one ${product.name}`}
                onClick={() => onDecrement(product.id)}
              >
                −
              </button>
              <span className="qty-val">{quantity}</span>
              <button
                type="button"
                className="qty-btn qty-btn--plus"
                aria-label={`Add one more ${product.name}`}
                disabled={quantity >= product.stock}
                onClick={() => onAdd(product)}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="cart-add-btn"
              aria-label={`Add ${product.name} to order`}
              disabled={unavailable}
              onClick={() => onAdd(product)}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="17" cy="20" r="1.5" />
                <path d="M3 4h2l2.2 10.5a2 2 0 0 0 2 1.5h7.8a2 2 0 0 0 1.9-1.4L21 8H7" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

interface PosMenuProps {
  products: readonly Product[];
  selectedCategory: string;
  loading: boolean;
  filtersActive: boolean;
  getQuantity: (productId: number) => number;
  onSelectCategory: (category: string) => void;
  onClearFilters: () => void;
  onAdd: (product: Product) => void;
  onDecrement: (productId: number) => void;
}

export function PosOrderView({
  products,
  selectedCategory,
  loading,
  filtersActive,
  getQuantity,
  onSelectCategory,
  onClearFilters,
  onAdd,
  onDecrement,
}: PosMenuProps) {
  const allCategories = ["", ...CATEGORIES];

  return (
    <div className="pos-menu-col">
      <div className="category-bar" role="tablist" aria-label="Menu categories">
        {allCategories.map((cat) => {
          const label = cat === "" ? "All Menu" : cat;
          const active = selectedCategory === cat;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={active}
              className={`cat-pill${active ? " is-active" : ""}`}
              onClick={() => onSelectCategory(cat)}
            >
              <span className="cat-icon" aria-hidden="true">
                {CATEGORY_EMOJI[cat] ?? "🍴"}
              </span>
              {label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="food-grid" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton skeleton--card" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="table-card">
          <EmptyState
            title="No menu items found"
            description="Try a different category or clear your search filter."
            action={
              filtersActive ? (
                <Button variant="secondary" onClick={onClearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="food-grid">
          {products.map((product) => (
            <FoodCard
              key={product.id}
              product={product}
              quantity={getQuantity(product.id)}
              onAdd={onAdd}
              onDecrement={onDecrement}
            />
          ))}
        </div>
      )}
    </div>
  );
}
