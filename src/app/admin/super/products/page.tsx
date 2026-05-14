"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Eye,
  MousePointerClick,
  Package,
  ExternalLink,
  ArrowUpDown,
  Store,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

type SortBy = "newest" | "views" | "clicks" | "price_desc" | "price_asc";

export default function SuperProductsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("newest");

  const data = useHydratedStore(() => {
    const allProducts = store.listProducts({ pageSize: 10000 });
    const categories = store.listCategories();
    return { products: allProducts.items, categories };
  });

  const products = data?.products ?? [];
  const categories = data?.categories ?? [];

  const filtered = useMemo(() => {
    let list = [...products];

    if (category) {
      list = list.filter((p) => p.category === category);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.entrepreneur.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case "views":
        list.sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
        break;
      case "clicks":
        list.sort((a, b) => (b.whatsapp_clicks ?? 0) - (a.whatsapp_clicks ?? 0));
        break;
      case "price_desc":
        list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case "price_asc":
        list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
        break;
      case "newest":
      default:
        list.sort((a, b) => b.created_at.localeCompare(a.created_at));
    }

    return list;
  }, [products, search, category, sortBy]);

  const stats = useMemo(() => {
    const totalViews = products.reduce((s, p) => s + (p.views ?? 0), 0);
    const totalClicks = products.reduce((s, p) => s + (p.whatsapp_clicks ?? 0), 0);
    const avgPrice =
      products.length > 0
        ? products.reduce((s, p) => s + (p.price ?? 0), 0) / products.filter((p) => p.price).length
        : 0;
    return { total: products.length, totalViews, totalClicks, avgPrice };
  }, [products]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Productos</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Todos los productos de la plataforma
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total productos</p>
          </CardContent>
        </Card>
        <Card className="border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{stats.totalViews.toLocaleString("es-AR")}</p>
            <p className="text-xs text-muted-foreground">Vistas totales</p>
          </CardContent>
        </Card>
        <Card className="border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{stats.totalClicks}</p>
            <p className="text-xs text-muted-foreground">Clics WA</p>
          </CardContent>
        </Card>
        <Card className="border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">${Math.round(stats.avgPrice).toLocaleString("es-AR")}</p>
            <p className="text-xs text-muted-foreground">Precio promedio</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar producto, emprendimiento..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 rounded-xl border border-border bg-background px-3 text-sm cursor-pointer"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortBy)}
          className="h-9 rounded-xl border border-border bg-background px-3 text-sm cursor-pointer"
        >
          <option value="newest">Más recientes</option>
          <option value="views">Más vistas</option>
          <option value="clicks">Más clics WA</option>
          <option value="price_desc">Mayor precio</option>
          <option value="price_asc">Menor precio</option>
        </select>
      </div>

      {/* Results count */}
      <p className="text-xs text-muted-foreground">
        Mostrando {filtered.length} de {products.length} productos
      </p>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No se encontraron productos</p>
        </div>
      ) : (
        <div className="border border-border/40 rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Producto</TableHead>
                <TableHead className="hidden sm:table-cell">Emprendimiento</TableHead>
                <TableHead className="hidden md:table-cell">Categoría</TableHead>
                <TableHead className="hidden md:table-cell text-right">Precio</TableHead>
                <TableHead className="text-center">Vistas</TableHead>
                <TableHead className="hidden sm:table-cell text-center">WA</TableHead>
                <TableHead className="text-right">Ver</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.slice(0, 50).map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      {p.image_url ? (
                        <img
                          src={p.image_url}
                          alt=""
                          className="h-9 w-9 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-lg bg-muted shrink-0 flex items-center justify-center">
                          <Package className="h-4 w-4 text-muted-foreground/40" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate max-w-[200px]">{p.name}</p>
                        <p className="text-xs text-muted-foreground sm:hidden">{p.entrepreneur.name}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Store className="h-3 w-3" />
                      <span className="truncate max-w-[120px]">{p.entrepreneur.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge variant="secondary" className="text-[10px] capitalize">
                      {p.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-right text-sm">
                    {p.price ? `$${Number(p.price).toLocaleString("es-AR")}` : "—"}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1 text-sm">
                      <Eye className="h-3 w-3 text-muted-foreground" />
                      {p.views ?? 0}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-center">
                    <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                      <MousePointerClick className="h-3 w-3" />
                      {p.whatsapp_clicks ?? 0}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <a
                      href={`/product/${p.entrepreneur.slug}/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
