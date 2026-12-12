import { useEffect, useState } from "react";
import type { Theme } from "../../hooks/useTheme";

export type ActiveView = "pos" | "products";

function LogoMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="8.5" r="3" fill="#F97316" />
      <circle cx="16" cy="23.5" r="3" fill="#F97316" />
      <circle cx="8.5" cy="16" r="3" fill="#F97316" />
      <circle cx="23.5" cy="16" r="3" fill="#F97316" />
      <circle cx="16" cy="16" r="2.2" fill="#FDBA74" />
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
            title="POS Order"
            aria-label="POS Order"
            aria-current={activeView === "pos" ? "page" : undefined}
            onClick={() => select("pos")}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span className="nav-label">POS Order</span>
            {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
          </button>

          <button
            type="button"
            className="nav-item"
            title="Menu & Products"
            aria-label="Menu & Products"
            aria-current={activeView === "products" ? "page" : undefined}
            onClick={() => select("products")}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 8l-9-5-9 5 9 5 9-5z" />
              <path d="M3 8v8l9 5 9-5V8" />
              <path d="M12 13v8" />
            </svg>
            <span className="nav-label">Menu & Products</span>
          </button>

          <button
            type="button"
            className="nav-item is-disabled"
            title="Kitchen Display (Soon)"
            aria-label="Kitchen Display"
            disabled
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 2h12l2 5H4l2-5zM4 7v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7M9 12h6" />
            </svg>
            <span className="nav-label">Kitchen</span>
          </button>

          <button
            type="button"
            className="nav-item is-disabled"
            title="Sales Reports (Soon)"
            aria-label="Sales Reports"
            disabled
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
            </svg>
            <span className="nav-label">Reports</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="nav-item"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={onToggleTheme}
          >
            {theme === "dark" ? (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
            <span className="nav-label">{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
