import type { ProductStats } from "../../utils/productUtils";

interface StatsCardsProps {
  stats: ProductStats;
}

interface StatConfig {
  key: keyof ProductStats;
  label: string;
  tone: "primary" | "success" | "warning";
  icon: string;
}

const STAT_CARDS: StatConfig[] = [
  { key: "total", label: "Total Products", tone: "primary", icon: "M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8" },
  { key: "active", label: "Active Products", tone: "success", icon: "M20 6L9 17l-5-5" },
  { key: "lowStock", label: "Low Stock", tone: "warning", icon: "M12 3l10 18H2L12 3zM12 10v4M12 17.5v.01" },
];

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <section className="stats" aria-label="Product statistics">
      {STAT_CARDS.map((card) => (
        <div className="stat-card" key={card.key}>
          <span className={`stat-icon stat-icon--${card.tone}`} aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={card.icon} />
            </svg>
          </span>
          <div>
            <p className="stat-label">{card.label}</p>
            <p className="stat-value">{stats[card.key]}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

