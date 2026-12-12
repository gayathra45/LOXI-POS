import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createProduct,
  deleteProduct,
  getProducts,
  placeOrder,
  updateProduct,
} from "../services/productService";
import type { Product, ProductInput, ProductStatus } from "../types/product";
import {
  EMPTY_FILTERS,
  clampPage,
  computeStats,
  filterProducts,
  hasActiveFilters,
  paginate,
  type ProductFilterState,
} from "../utils/productUtils";
import { useDebounce } from "./useDebounce";

const SEARCH_DEBOUNCE_MS = 300;

export function useProducts() {
  const [filters, setFilters] = useState<ProductFilterState>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<Product[]>([]);
  // Full catalog (fetched with no search) keeps stats stable while searching.
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const requestId = useRef(0);

  const debouncedSearch = useDebounce(filters.search, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    getProducts({ search: debouncedSearch })
      .then((data) => {
        if (id !== requestId.current) return;
        setResults(data);
        if (debouncedSearch.trim() === "") setCatalog(data);
      })
      .catch((e: unknown) => {
        if (id !== requestId.current) return;
        setError(e instanceof Error ? e.message : "Something went wrong");
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, [debouncedSearch, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const effectiveFilters = useMemo<ProductFilterState>(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch],
  );

  const filtered = useMemo(
    () => filterProducts(results, effectiveFilters),
    [results, effectiveFilters],
  );
  const slice = useMemo(() => paginate(filtered, page), [filtered, page]);
  const stats = useMemo(() => computeStats(catalog), [catalog]);

  // Keep stored page in sync when the clamped page differs (e.g. last page emptied by delete).
  useEffect(() => {
    const safe = clampPage(page, filtered.length);
    if (safe !== page) setPage(safe);
  }, [page, filtered.length]);

  const setSearch = useCallback((search: string) => {
    setFilters((f) => ({ ...f, search }));
    setPage(1);
  }, []);
  const setCategory = useCallback((category: string) => {
    setFilters((f) => ({ ...f, category }));
    setPage(1);
  }, []);
  const setStatus = useCallback((status: "" | ProductStatus) => {
    setFilters((f) => ({ ...f, status, lowStockOnly: false }));
    setPage(1);
  }, []);
  const selectStatFilter = useCallback((key: "total" | "active" | "lowStock") => {
    if (key === "total") {
      setFilters((f) => ({ ...f, status: "", lowStockOnly: false }));
    } else if (key === "active") {
      setFilters((f) => ({ ...f, status: "Active", lowStockOnly: false }));
    } else {
      setFilters((f) => ({ ...f, status: "", lowStockOnly: true }));
    }
    setPage(1);
  }, []);
  const clearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }, []);

  const create = useCallback(async (input: ProductInput) => {
    const created = await createProduct(input);
    setCatalog((prev) => [...prev, created]);
    setResults((prev) => [...prev, created]);
    return created;
  }, []);

  const update = useCallback(async (id: number, input: ProductInput) => {
    const updated = await updateProduct(id, input);
    const swap = (prev: Product[]) => prev.map((p) => (p.id === id ? updated : p));
    setCatalog(swap);
    setResults(swap);
    return updated;
  }, []);

  const remove = useCallback(async (id: number) => {
    await deleteProduct(id);
    const drop = (prev: Product[]) => prev.filter((p) => p.id !== id);
    setCatalog(drop);
    setResults(drop);
  }, []);

  const checkout = useCallback(async (items: readonly { productId: number; quantity: number }[]) => {
    const updatedCatalog = await placeOrder(items);
    const byId = new Map(updatedCatalog.map((p) => [p.id, p]));
    setCatalog(updatedCatalog);
    setResults((prev) => prev.map((p) => byId.get(p.id) ?? p));
    return updatedCatalog;
  }, []);

  return {
    filters,
    filtersActive: hasActiveFilters(filters),
    slice,
    stats,
    catalog,
    filtered,
    page: slice.page,
    setPage,
    setSearch,
    setCategory,
    setStatus,
    selectStatFilter,
    clearFilters,
    loading,
    error,
    reload,
    create,
    update,
    remove,
    checkout,
    isCatalogEmpty: !loading && !error && catalog.length === 0 && !hasActiveFilters(filters),
  };
}

