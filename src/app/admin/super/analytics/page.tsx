"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  BarChart3,
  MapPin,
  Store,
  Eye,
  MousePointerClick,
  Package,
  Award,
} from "lucide-react";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

export default function SuperAnalyticsPage() {
  const data = useHydratedStore(() => {
    const allEnts = store.listEntrepreneurs({ includeInactive: true });
    const products = store.listProducts({ pageSize: 10000 });
    const categories = store.listCategories();

    // Products per category
    const categoryStats = categories.map((cat) => {
      const catProducts = products.items.filter((p) => p.category === cat.slug);
      const views = catProducts.reduce((s, p) => s + (p.views ?? 0), 0);
      const clicks = catProducts.reduce((s, p) => s + (p.whatsapp_clicks ?? 0), 0);
      return {
        name: cat.name,
        slug: cat.slug,
        count: catProducts.length,
        views,
        clicks,
        conversionRate: views > 0 ? ((clicks / views) * 100).toFixed(1) : "0",
      };
    });

    // City distribution
    const cityCounts = new Map<string, number>();
    allEnts.forEach((e) => {
      cityCounts.set(e.city, (cityCounts.get(e.city) ?? 0) + 1);
    });
    const cityStats = [...cityCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([city, count]) => ({ city, count }));

    // Top performers (by WA clicks)
    const topByClicks = [...products.items]
      .sort((a, b) => (b.whatsapp_clicks ?? 0) - (a.whatsapp_clicks ?? 0))
      .slice(0, 8);

    // Price range distribution
    const priceRanges = [
      { label: "$0–$5.000", min: 0, max: 5000 },
      { label: "$5.000–$15.000", min: 5000, max: 15000 },
      { label: "$15.000–$30.000", min: 15000, max: 30000 },
      { label: "$30.000–$50.000", min: 30000, max: 50000 },
      { label: "+$50.000", min: 50000, max: Infinity },
    ].map((r) => ({
      ...r,
      count: products.items.filter((p) => (p.price ?? 0) >= r.min && (p.price ?? 0) < r.max).length,
    }));

    const totalViews = products.items.reduce((s, p) => s + (p.views ?? 0), 0);
    const totalClicks = products.items.reduce((s, p) => s + (p.whatsapp_clicks ?? 0), 0);
    const globalConversion = totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(1) : "0";

    return {
      categoryStats,
      cityStats,
      topByClicks,
      priceRanges,
      totalViews,
      totalClicks,
      globalConversion,
      totalEnts: allEnts.length,
      totalProducts: products.total,
    };
  });

  const d = data ?? {
    categoryStats: [],
    cityStats: [],
    topByClicks: [],
    priceRanges: [],
    totalViews: 0,
    totalClicks: 0,
    globalConversion: "0",
    totalEnts: 0,
    totalProducts: 0,
  };

  const maxCategoryCount = Math.max(...d.categoryStats.map((c) => c.count), 1);
  const maxCityCount = Math.max(...d.cityStats.map((c) => c.count), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Métricas detalladas de la plataforma
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="border-border/40">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <Eye className="h-3.5 w-3.5" />
              Vistas totales
            </div>
            <p className="text-2xl font-bold">{d.totalViews.toLocaleString("es-AR")}</p>
          </CardContent>
        </Card>
        <Card className="border-border/40">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <MousePointerClick className="h-3.5 w-3.5" />
              Clics WhatsApp
            </div>
            <p className="text-2xl font-bold">{d.totalClicks.toLocaleString("es-AR")}</p>
          </CardContent>
        </Card>
        <Card className="border-border/40">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <TrendingUp className="h-3.5 w-3.5" />
              Tasa de conversión
            </div>
            <p className="text-2xl font-bold">{d.globalConversion}%</p>
          </CardContent>
        </Card>
        <Card className="border-border/40">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <Package className="h-3.5 w-3.5" />
              Promedio prod/tienda
            </div>
            <p className="text-2xl font-bold">
              {d.totalEnts > 0 ? (d.totalProducts / d.totalEnts).toFixed(1) : "0"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Performance */}
        <Card className="border-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Productos por categoría
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {d.categoryStats.map((cat) => (
              <div key={cat.slug} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{cat.name}</span>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{cat.count} prod.</span>
                    <span>{cat.views} vistas</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {cat.conversionRate}% conv.
                    </Badge>
                  </div>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary/60 rounded-full transition-all"
                    style={{ width: `${(cat.count / maxCategoryCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* City Distribution */}
        <Card className="border-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Distribución por ciudad
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {d.cityStats.map((city) => (
              <div key={city.city} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{city.city}</span>
                  <span className="text-xs text-muted-foreground">
                    {city.count} emprendimiento{city.count !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[oklch(0.65_0.15_215)]/60 rounded-full transition-all"
                    style={{ width: `${(city.count / maxCityCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Price Distribution */}
        <Card className="border-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Distribución de precios
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2.5">
              {d.priceRanges.map((r) => {
                const maxCount = Math.max(...d.priceRanges.map((x) => x.count), 1);
                return (
                  <div key={r.label} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-28 shrink-0">{r.label}</span>
                    <div className="flex-1 h-5 bg-muted rounded-lg overflow-hidden relative">
                      <div
                        className="h-full bg-[oklch(0.65_0.18_150)]/40 rounded-lg"
                        style={{ width: `${(r.count / maxCount) * 100}%` }}
                      />
                      <span className="absolute inset-y-0 right-2 flex items-center text-[10px] font-medium text-foreground/60">
                        {r.count}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top by WA Clicks */}
        <Card className="border-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Award className="h-4 w-4 text-[oklch(0.85_0.16_85)]" />
              Top productos (clics WA)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2.5">
              {d.topByClicks.map((p, i) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 py-1.5 border-b border-border/20 last:border-0"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-muted text-[10px] font-bold text-muted-foreground shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{p.name}</p>
                    <p className="text-[10px] text-muted-foreground">{p.entrepreneur.name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-semibold text-[oklch(0.55_0.16_155)]">
                      {p.whatsapp_clicks} clics
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {p.views} vistas
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
