import { useEffect, useState } from "react";
import type { Theme } from "../../hooks/useTheme";

export type ActiveView = "pos" | "products";

/** Ultra-minimalist monochrome geometric LoxiPOS mark (L-bar + focal dot). */
function LogoMark() {
  return (
    <svg className="brand-logo" width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M11 8.5a3 3 0 0 1 3 3V25h12.5a3 3 0 0 1 0 6H11a3 3 0 0 1-3-3V11.5a3 3 0 0 1 3-3z"
        fill="currentColor"
      />
      <circle cx="25.5" cy="14.5" r="4.8" fill="currentColor" />
    </svg>
  );
}

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  theme: Theme;
  onToggleTheme: () => void;
  cartCount: number;
}

export function Sidebar({
  activeView,
  onSelectView,
  theme,
  onToggleTheme,
  cartCount,
}: SidebarProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const select = (view: ActiveView) => {
    onSelectView(view);
    setOpen(false);
  };

  return (
    <>
      <header className="mobile-bar">
        <div className="mobile-bar-left">
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            aria-label="Open navigation menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <div className="brand">
            <LogoMark />
            <span className="brand-wordmark">
              Loxi<em>POS</em>
            </span>
          </div>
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
      </header>

      <div
        className={`sidebar-backdrop${open ? " is-open" : ""}`}
        onClick={() => setOpen(false)}
      />

      <aside className={`sidebar${open ? " is-open" : ""}`} aria-label="Primary">
        <div className="brand">
          <LogoMark />
          <span className="brand-wordmark">
            Loxi<em>POS</em>
          </span>
          <button
            type="button"
            className="btn btn--ghost btn--icon sidebar-close"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <nav className="nav" aria-label="Main navigation">
          <button
            type="button"
            className="nav-item"
            aria-label="Menu"
            aria-current={activeView === "pos" ? "page" : undefined}
            onClick={() => select("pos")}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 7V5M9 5h6" />
            </svg>
            <span className="nav-label">Menu</span>
            {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
          </button>

          <button
            type="button"
            className="nav-item"
            aria-label="Products"
            aria-current={activeView === "products" ? "page" : undefined}
            onClick={() => select("products")}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
              <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
              <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
              <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
            </svg>
            <span className="nav-label">Products</span>
          </button>

          <button
            type="button"
            className="nav-item is-disabled"
            aria-label="Orders"
            disabled
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="5" y="3" width="14" height="18" rx="2" />
              <path d="M9 8h6M9 12h6M9 16h4" />
            </svg>
            <span className="nav-label">Orders</span>
          </button>

          <button
            type="button"
            className="nav-item is-disabled"
            aria-label="History"
            disabled
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5v4.8l3.2 1.8" />
            </svg>
            <span className="nav-label">History</span>
          </button>

          <button
            type="button"
            className="nav-item is-disabled"
            aria-label="Reports"
            disabled
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21.2 15.9A9 9 0 1 1 11 3v9h10.2z" />
              <path d="M14 3.4A9 9 0 0 1 20.6 10H14V3.4z" />
            </svg>
            <span className="nav-label">Reports</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="nav-item"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={onToggleTheme}
          >
            {theme === "dark" ? (
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
            <span className="nav-label">{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
