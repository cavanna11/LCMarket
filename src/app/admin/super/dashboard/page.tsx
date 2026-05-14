"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Package,
  Eye,
  MousePointerClick,
  TrendingUp,
  Store,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

export default function SuperDashboardPage() {
  const data = useHydratedStore(() => {
    const allEnts = store.listEntrepreneurs({ includeInactive: true });
    const activeEnts = allEnts.filter((e) => e.status === "active");
    const pausedEnts = allEnts.filter((e) => e.status === "paused");
    const products = store.listProducts({ pageSize: 10000 });
    const categories = store.listCategories();

    const totalViews = products.items.reduce((s, p) => s + (p.views ?? 0), 0);
    const totalClicks = products.items.reduce((s, p) => s + (p.whatsapp_clicks ?? 0), 0);

    // Top entrepreneurs by product count
    const entProductCounts = new Map<string, number>();
    products.items.forEach((p) => {
      entProductCounts.set(p.entrepreneur.id, (entProductCounts.get(p.entrepreneur.id) ?? 0) + 1);
    });

    const topEnts = [...entProductCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => {
        const ent = allEnts.find((e) => e.id === id);
        return { id, name: ent?.name ?? "—", city: ent?.city ?? "", count, status: ent?.status ?? "active" };
      });

    // Top products by views
    const topProducts = [...products.items]
      .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
      .slice(0, 5);

    // Recent entrepreneurs
    const recentEnts = [...allEnts]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 5);

    return {
      totalEnts: allEnts.length,
      activeEnts: activeEnts.length,
      pausedEnts: pausedEnts.length,
      totalProducts: products.total,
      totalViews,
      totalClicks,
      totalCategories: categories.length,
      topEnts,
      topProducts,
      recentEnts,
    };
  });

  const d = data ?? {
    totalEnts: 0,
    activeEnts: 0,
    pausedEnts: 0,
    totalProducts: 0,
    totalViews: 0,
    totalClicks: 0,
    totalCategories: 0,
    topEnts: [],
    topProducts: [],
    recentEnts: [],
  };

  const metrics = [
    {
      label: "Emprendimientos",
      value: d.totalEnts,
      sub: `${d.activeEnts} activos`,
      icon: Users,
      color: "text-[oklch(0.65_0.15_215)]",
      bgColor: "bg-[oklch(0.65_0.15_215)]/8",
    },
    {
      label: "Productos totales",
      value: d.totalProducts,
      icon: Package,
      color: "text-[oklch(0.65_0.18_150)]",
      bgColor: "bg-[oklch(0.65_0.18_150)]/8",
    },
    {
      label: "Vistas totales",
      value: d.totalViews.toLocaleString("es-AR"),
      icon: Eye,
      color: "text-[oklch(0.65_0.16_285)]",
      bgColor: "bg-[oklch(0.65_0.16_285)]/8",
    },
    {
      label: "Clics WhatsApp",
      value: d.totalClicks.toLocaleString("es-AR"),
      icon: MousePointerClick,
      color: "text-[oklch(0.65_0.18_155)]",
      bgColor: "bg-[oklch(0.65_0.18_155)]/8",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[oklch(0.85_0.16_85)] to-[oklch(0.75_0.18_65)] shadow-lg shadow-[oklch(0.85_0.16_85)]/20">
          <ShieldCheck className="h-5 w-5 text-[oklch(0.15_0.04_80)]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Panel SuperAdmin</h1>
          <p className="text-sm text-muted-foreground">
            Vista general de la plataforma LC Market
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.label} className="border-border/40 hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {m.label}
                    </p>
                    <p className="text-2xl font-bold mt-1.5">{m.value}</p>
                    {m.sub && (
                      <p className="text-xs text-muted-foreground mt-0.5">{m.sub}</p>
                    )}
                  </div>
                  <div className={`p-2.5 rounded-xl ${m.bgColor}`}>
                    <Icon className={`h-5 w-5 ${m.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/super/entrepreneurs">
          <Button className="cursor-pointer bg-[oklch(0.16_0.025_260)] hover:bg-[oklch(0.22_0.03_260)]">
            <Users className="h-4 w-4 mr-2" />
            Gestionar emprendimientos
          </Button>
        </Link>
        <Link href="/admin/super/products">
          <Button variant="outline" className="cursor-pointer">
            <Package className="h-4 w-4 mr-2" />
            Ver todos los productos
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Entrepreneurs */}
        <Card className="border-border/40">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Top Emprendimientos</CardTitle>
              <Link href="/admin/super/entrepreneurs" className="text-xs text-primary hover:underline flex items-center gap-1">
                Ver todos <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {d.topEnts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sin datos</p>
            ) : (
              <div className="space-y-3">
                {d.topEnts.map((ent, i) => (
                  <div
                    key={ent.id}
                    className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{ent.name}</p>
                      <p className="text-xs text-muted-foreground">{ent.city}</p>
                    </div>
                    <Badge
                      variant={ent.status === "active" ? "default" : "secondary"}
                      className="text-[10px] shrink-0"
                    >
                      {ent.count} prod.
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products by Views */}
        <Card className="border-border/40">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Productos más vistos</CardTitle>
              <Link href="/admin/super/products" className="text-xs text-primary hover:underline flex items-center gap-1">
                Ver todos <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {d.topProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sin datos</p>
            ) : (
              <div className="space-y-3">
                {d.topProducts.map((p, i) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.entrepreneur.name}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Eye className="h-3 w-3" />
                        {p.views}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground/60">
                        <MousePointerClick className="h-2.5 w-2.5" />
                        {p.whatsapp_clicks}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Entrepreneurs */}
        <Card className="border-border/40 lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Emprendimientos recientes</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {d.recentEnts.map((ent) => (
                <div
                  key={ent.id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-border/40 bg-card hover:shadow-sm transition-shadow"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <Store className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{ent.name}</p>
                    <p className="text-[10px] text-muted-foreground">{ent.city}</p>
                    <Badge
                      variant={ent.status === "active" ? "default" : "secondary"}
                      className="text-[9px] mt-1 px-1.5 py-0"
                    >
                      {ent.status === "active" ? "Activo" : ent.status === "paused" ? "Pausado" : "Eliminado"}
                    </Badge>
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
