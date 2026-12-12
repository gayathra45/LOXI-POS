import { useMemo, useState } from "react";
import { makeCartKey } from "../../hooks/useCart";
import { CATEGORIES, type Product, type ProductSize } from "../../types/product";
import { formatLKR } from "../../utils/format";
import { getStockLevel, sortByAvailability } from "../../utils/productUtils";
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
  getQuantity: (productId: number, size?: ProductSize) => number;
  getTotalForProduct: (productId: number) => number;
  onAdd: (product: Product, size?: ProductSize) => void;
  onDecrement: (key: string) => void;
}

function FoodCard({
  product,
  getQuantity,
  getTotalForProduct,
  onAdd,
  onDecrement,
}: FoodCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const defaultSize =
    product.sizes?.find((s) => s.size === "Medium")?.size ?? product.sizes?.[0]?.size;
  const [selectedSize, setSelectedSize] = useState<ProductSize | undefined>(defaultSize);

  const activeSizeOption = product.sizes?.find((s) => s.size === selectedSize);
  const displayPrice = activeSizeOption ? activeSizeOption.price : product.price;

  const quantity = getQuantity(product.id, selectedSize);
  const totalInCart = getTotalForProduct(product.id);
  const stockLevel = getStockLevel(product.stock);
  const unavailable = product.stock === 0 || product.status !== "Active";
  const atStockLimit = totalInCart >= product.stock;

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

        {product.sizes && product.sizes.length > 0 && (
          <div className="size-pills" role="group" aria-label={`Size for ${product.name}`}>
            {product.sizes.map((opt) => (
              <button
                key={opt.size}
                type="button"
                aria-pressed={selectedSize === opt.size}
                className={`size-pill${selectedSize === opt.size ? " is-active" : ""}`}
                onClick={() => setSelectedSize(opt.size)}
              >
                {opt.size}
              </button>
            ))}
          </div>
        )}

        <div className="food-footer">
          <span className="food-price">{formatLKR(displayPrice)}</span>
          {quantity > 0 ? (
            <div className="qty-stepper">
              <button
                type="button"
                className="qty-btn"
                aria-label={`Remove one ${product.name}${selectedSize ? ` (${selectedSize})` : ""}`}
                onClick={() => onDecrement(makeCartKey(product.id, selectedSize))}
              >
                −
              </button>
              <span className="qty-val">{quantity}</span>
              <button
                type="button"
                className="qty-btn qty-btn--plus"
                aria-label={`Add one more ${product.name}${selectedSize ? ` (${selectedSize})` : ""}`}
                disabled={atStockLimit}
                onClick={() => onAdd(product, selectedSize)}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="cart-add-btn"
              aria-label={`Add ${product.name}${selectedSize ? ` (${selectedSize})` : ""} to order`}
              disabled={unavailable || atStockLimit}
              onClick={() => onAdd(product, selectedSize)}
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
  getQuantity: (productId: number, size?: ProductSize) => number;
  getTotalForProduct: (productId: number) => number;
  onSelectCategory: (category: string) => void;
  onClearFilters: () => void;
  onAdd: (product: Product, size?: ProductSize) => void;
  onDecrement: (key: string) => void;
}

export function PosOrderView({
  products,
  selectedCategory,
  loading,
  filtersActive,
  getQuantity,
  getTotalForProduct,
  onSelectCategory,
  onClearFilters,
  onAdd,
  onDecrement,
}: PosMenuProps) {
  const allCategories = ["", ...CATEGORIES];
  const orderedProducts = useMemo(() => sortByAvailability(products), [products]);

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
      ) : orderedProducts.length === 0 ? (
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
          {orderedProducts.map((product) => (
            <FoodCard
              key={product.id}
              product={product}
              getQuantity={getQuantity}
              getTotalForProduct={getTotalForProduct}
              onAdd={onAdd}
              onDecrement={onDecrement}
            />
          ))}
        </div>
      )}
    </div>
  );
}
