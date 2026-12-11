import { Sidebar } from "./components/layout/Sidebar";
import { ProductsPage } from "./pages/ProductsPage";

export default function App() {
  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <ProductsPage />
      </main>
    </div>
  );
}

