import { useEffect, useState } from "react";
import { Sidebar, type ActiveView } from "./components/layout/Sidebar";
import { useCart } from "./hooks/useCart";
import { useTheme } from "./hooks/useTheme";
import { ProductsPage } from "./pages/ProductsPage";

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>("pos");
  const { theme, toggleTheme } = useTheme();
  const cart = useCart();

  useEffect(() => {
    document.title =
      activeView === "pos" ? "LoxiPOS — Restaurant POS" : "LoxiPOS — Menu & Products";
  }, [activeView]);

  return (
    <div className="app">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        theme={theme}
        onToggleTheme={toggleTheme}
        cartCount={cart.summary.count}
      />
      <ProductsPage
        activeView={activeView}
        onSelectView={setActiveView}
        theme={theme}
        onToggleTheme={toggleTheme}
        cart={cart}
      />
    </div>
  );
}
