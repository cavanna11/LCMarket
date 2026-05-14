"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Eye, MousePointerClick, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/mock/auth";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

export default function DashboardPage() {
  const { session, effectiveUser } = useAuth();
  const userId = effectiveUser?.id ?? session?.user.id;

  const data = useHydratedStore(() => {
    if (!userId) return null;
    const entrepreneur = store.getEntrepreneurByUserId(userId);
    if (!entrepreneur) return { entrepreneur: null, products: [], totalViews: 0, totalClicks: 0 };
    
    const allProducts = store.listProducts({
      entrepreneur_id: entrepreneur.id,
      pageSize: 1000,
    }).items;

    const totalViews = allProducts.reduce((sum, p) => sum + (p.views ?? 0), 0);
    const totalClicks = allProducts.reduce((sum, p) => sum + (p.whatsapp_clicks ?? 0), 0);

    return { entrepreneur, products: allProducts, totalViews, totalClicks };
  }, [userId]);

  const entrepreneur = data?.entrepreneur;
  const products = data?.products ?? [];
  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.is_active).length;
  const recentProducts = products.slice(0, 5);
  const totalViews = data?.totalViews ?? 0;
  const totalClicks = data?.totalClicks ?? 0;

  const metrics = [
    {
      label: "Total Productos",
      value: totalProducts,
      icon: Package,
      color: "text-primary",
    },
    {
      label: "Productos Activos",
      value: activeProducts,
      icon: TrendingUp,
      color: "text-success",
    },
    {
      label: "Vistas",
      value: totalViews,
      icon: Eye,
      color: "text-sea",
    },
    {
      label: "Clics WhatsApp",
      value: totalClicks,
      icon: MousePointerClick,
      color: "text-[#25D366]",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Resumen de {entrepreneur?.name ?? "tu emprendimiento"}
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="border-border/50 bg-card/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{metric.label}</p>
                    <p className={`text-3xl font-bold mt-1 ${metric.color}`}>
                      {metric.value}
                    </p>
                  </div>
                  <Icon className={`h-8 w-8 ${metric.color} opacity-50`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/products/create">
          <Button className="cursor-pointer">
            <Package className="h-4 w-4 mr-2" />
            Crear producto
          </Button>
        </Link>
        <Link href="/admin/entrepreneur">
          <Button variant="outline" className="cursor-pointer">
            Editar perfil
          </Button>
        </Link>
      </div>

      {/* Recent Products */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle className="text-lg">Últimos productos</CardTitle>
        </CardHeader>
        <CardContent>
          {recentProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Todavía no tenés productos.{" "}
              <Link href="/admin/products/create" className="text-primary hover:underline">
                Creá tu primero
              </Link>
            </p>
          ) : (
            <div className="space-y-3">
              {recentProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={product.is_active ? "default" : "secondary"} className="text-xs">
                      {product.is_active ? "Activo" : "Inactivo"}
                    </Badge>
                    <Link href={`/admin/products/${product.id}/edit`}>
                      <Button variant="ghost" size="sm" className="text-xs cursor-pointer">
                        Editar
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
