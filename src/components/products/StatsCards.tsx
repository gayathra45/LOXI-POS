import type { ProductStats } from "../../utils/productUtils";

export type StatFilterKey = keyof ProductStats;

interface StatsCardsProps {
  stats: ProductStats;
  activeKey: StatFilterKey | null;
  onSelect: (key: StatFilterKey) => void;
}

interface StatConfig {
  key: StatFilterKey;
  label: string;
  tone: "primary" | "success" | "warning";
}

const STAT_CARDS: StatConfig[] = [
  { key: "total", label: "Total Products", tone: "primary" },
  { key: "active", label: "Active Products", tone: "success" },
  { key: "lowStock", label: "Low Stock", tone: "warning" },
];

function StatIcon({ type }: { type: StatFilterKey }) {
  if (type === "total") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z" />
        <path d="M3 12l9 4.5 9-4.5" />
        <path d="M3 16.5L12 21l9-4.5" />
      </svg>
    );
  }
  if (type === "active") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M8.5 12.2l2.4 2.4 4.8-5" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.3 3.9L2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4.2" />
      <circle cx="12" cy="16.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function StatsCards({ stats, activeKey, onSelect }: StatsCardsProps) {
  return (
    <section className="stats" aria-label="Product statistics">
      {STAT_CARDS.map((card) => {
        const isSelected = activeKey === card.key;
        return (
          <button
            type="button"
            className={`stat-card stat-card--interactive${isSelected ? ` is-active is-active--${card.tone}` : ""}`}
            key={card.key}
            aria-pressed={isSelected}
            onClick={() => onSelect(card.key)}
          >
            <div className="stat-meta">
              <p className="stat-label">{card.label}</p>
              <p className="stat-value">{stats[card.key]}</p>
            </div>
            <span className={`stat-icon stat-icon--${card.tone}`} aria-hidden="true">
              <StatIcon type={card.key} />
            </span>
          </button>
        );
      })}
    </section>
  );
}
