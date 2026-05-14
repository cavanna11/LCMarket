"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProductGrid } from "@/components/products/product-grid";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, X, Clock, SlidersHorizontal } from "lucide-react";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

const PAGE_SIZE = 20;

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "";

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<"" | "price_asc" | "price_desc">("");
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  const data = useHydratedStore(
    () =>
      store.listProducts({
        search: query.trim() || undefined,
        category: category || undefined,
        sort: sort || undefined,
        page,
        pageSize: PAGE_SIZE,
      }),
    [query, category, page, sort]
  );

  const categories = useHydratedStore(() => store.listCategories());

  useEffect(() => {
    try {
      const stored = localStorage.getItem("lcmarket.searchHistory");
      if (stored) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSearchHistory(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

  // Sync URL with state cuando cambia query/category
  const syncUrl = (q: string, cat: string) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (cat) sp.set("category", cat);
    const next = sp.toString();
    router.replace(`/search${next ? `?${next}` : ""}`, { scroll: false });
  };

  const saveToHistory = (term: string) => {
    const updated = [term, ...searchHistory.filter((h) => h !== term)].slice(0, 8);
    setSearchHistory(updated);
    try {
      localStorage.setItem("lcmarket.searchHistory", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) saveToHistory(trimmed);
    setPage(1);
    syncUrl(trimmed, category);
  };

  const handleHistoryClick = (term: string) => {
    setQuery(term);
    setPage(1);
    syncUrl(term, category);
  };

  const handleCategoryClick = (slug: string) => {
    const next = category === slug ? "" : slug;
    setCategory(next);
    setPage(1);
    syncUrl(query.trim(), next);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("lcmarket.searchHistory");
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("");
    setSort("");
    setPage(1);
    router.replace("/search", { scroll: false });
  };

  const hasActiveFilters = query.trim() || category || sort;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold mb-1">
          Buscar productos
        </h1>
        <p className="text-muted-foreground mb-5">
          Filtrá por nombre, categoría o emprendimiento.
        </p>

        <form onSubmit={handleSubmit} className="relative max-w-2xl">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="¿Qué estás buscando? (remera, mochila, café…)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 pr-12 h-12 text-base bg-white rounded-full"
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setPage(1);
                syncUrl("", category);
              }}
              aria-label="Limpiar búsqueda"
              className="absolute right-4 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full hover:bg-secondary flex items-center justify-center cursor-pointer text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>
      </div>

      {/* Filtro por categoría — siempre visible */}
      {(categories?.length ?? 0) > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Categoría</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={!category ? "default" : "secondary"}
              className="cursor-pointer"
              onClick={() => handleCategoryClick("")}
            >
              Todas
            </Badge>
            {categories!.map((cat) => (
              <Badge
                key={cat.id}
                variant={category === cat.slug ? "default" : "secondary"}
                className="cursor-pointer"
                onClick={() => handleCategoryClick(cat.slug)}
              >
                {cat.name}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {!query && !category && searchHistory.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Búsquedas recientes
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearHistory}
              className="text-xs text-muted-foreground"
            >
              <X className="h-3 w-3 mr-1" />
              Limpiar
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {searchHistory.map((term) => (
              <Badge
                key={term}
                variant="outline"
                className="cursor-pointer"
                onClick={() => handleHistoryClick(term)}
              >
                {term}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <p className="text-sm text-muted-foreground">
          {data?.total ?? 0} {data?.total === 1 ? "resultado" : "resultados"}
          {query && <> para &quot;{query}&quot;</>}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="ml-3 text-xs text-primary hover:underline cursor-pointer"
            >
              Limpiar filtros
            </button>
          )}
        </p>
        <div className="flex items-center gap-2">
          {[
            { value: "", label: "Más recientes" },
            { value: "price_asc", label: "Menor precio" },
            { value: "price_desc", label: "Mayor precio" },
          ].map((s) => (
            <Badge
              key={s.value}
              variant={sort === s.value ? "default" : "secondary"}
              className="cursor-pointer"
              onClick={() => {
                setSort(s.value as typeof sort);
                setPage(1);
              }}
            >
              {s.label}
            </Badge>
          ))}
        </div>
      </div>

      <ProductGrid products={data?.items ?? []} loading={data === null} />

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          {page > 1 && (
            <Button variant="outline" size="sm" onClick={() => setPage(page - 1)}>
              Anterior
            </Button>
          )}
          <span className="text-sm text-muted-foreground px-4">
            Página {page} de {totalPages}
          </span>
          {page < totalPages && (
            <Button variant="outline" size="sm" onClick={() => setPage(page + 1)}>
              Siguiente
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
