"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tags, Package, ChevronRight } from "lucide-react";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

export default function SuperCategoriesPage() {
  const data = useHydratedStore(() => {
    const categories = store.listCategories();
    const products = store.listProducts({ pageSize: 10000 });

    return categories.map((cat) => {
      const catProducts = products.items.filter((p) => p.category === cat.slug);
      const subCounts = cat.subcategories.map((sub) => ({
        ...sub,
        count: catProducts.filter((p) => p.subcategory === sub.slug).length,
      }));
      return {
        ...cat,
        productCount: catProducts.length,
        totalViews: catProducts.reduce((s, p) => s + (p.views ?? 0), 0),
        subcategoriesWithCount: subCounts,
      };
    });
  });

  const categories = data ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Categorías</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Rubros y subcategorías de la plataforma
        </p>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Card key={cat.id} className="border-border/40 hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                    <Tags className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{cat.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{cat.description}</p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {/* Stats */}
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Package className="h-3.5 w-3.5" />
                  <span className="font-medium text-foreground">{cat.productCount}</span> productos
                </div>
                <div className="text-xs text-muted-foreground">
                  {cat.totalViews.toLocaleString("es-AR")} vistas
                </div>
              </div>

              {/* Subcategories */}
              {cat.subcategoriesWithCount.length > 0 && (
                <div className="border-t border-border/30 pt-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
                    Subcategorías
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.subcategoriesWithCount.map((sub) => (
                      <Badge
                        key={sub.slug}
                        variant="secondary"
                        className="text-[10px] gap-1"
                      >
                        {sub.name}
                        <span className="text-muted-foreground/60">({sub.count})</span>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
