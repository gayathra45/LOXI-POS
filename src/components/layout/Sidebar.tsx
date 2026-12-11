import { useEffect, useState } from "react";

function LogoMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#4F46E5" />
      <path
        d="M10 8v13a3 3 0 0 0 3 3h9"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="12" r="2.6" fill="#34D399" />
    </svg>
  );
}

interface NavLink {
  label: string;
  icon: string;
  active?: boolean;
}

const NAV: NavLink[] = [
  { label: "Products", icon: "M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8", active: true },
  { label: "Orders", icon: "M6 2h12l2 5H4l2-5zM4 7v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7M9 12h6" },
  { label: "Customers", icon: "M16 20v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1a4 4 0 0 0-3-3.9" },
  { label: "Reports", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
];

export function Sidebar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="mobile-bar">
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
          <span>
            Loxi<em>POS</em>
          </span>
        </div>
      </header>
      <div className={`sidebar-backdrop${open ? " is-open" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`sidebar${open ? " is-open" : ""}`} aria-label="Primary">
        <div className="brand">
          <LogoMark />
          <span>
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
          {NAV.map((item) => (
            <a
              key={item.label}
              href="#"
              className={`nav-item${item.active ? "" : " is-disabled"}`}
              aria-current={item.active ? "page" : undefined}
              aria-disabled={item.active ? undefined : true}
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={item.icon} />
              </svg>
              {item.label}
            </a>
          ))}
        </nav>
        <p className="sidebar-footer">LoxiPOS · Loxi Technologies</p>
      </aside>
    </>
  );
}

