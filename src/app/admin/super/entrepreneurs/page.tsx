"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  Pause,
  Play,
  Trash2,
  UserCheck,
  ExternalLink,
  Store,
  MapPin,
  Package,
  MousePointerClick,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/mock/auth";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

type StatusFilter = "all" | "active" | "paused";

export default function SuperEntrepreneursPage() {
  const { impersonate } = useAuth();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [refreshKey, setRefreshKey] = useState(0);

  const data = useHydratedStore(() => {
    const allEnts = store.listEntrepreneurs({ includeInactive: true });
    const users = store.listUsers();

    return allEnts.map((ent) => {
      const productResult = store.listProducts({
        entrepreneur_id: ent.id,
        pageSize: 10000,
      });
      const user = users.find((u) => u.id === ent.user_id);
      const totalViews = productResult.items.reduce((s, p) => s + (p.views ?? 0), 0);
      const totalClicks = productResult.items.reduce((s, p) => s + (p.whatsapp_clicks ?? 0), 0);

      return {
        ...ent,
        productCount: productResult.total,
        totalViews,
        totalClicks,
        userEmail: user?.email ?? "—",
        userId: user?.id,
      };
    });
  }, [refreshKey]);

  const entrepreneurs = data ?? [];

  const filtered = useMemo(() => {
    let list = entrepreneurs;
    if (statusFilter !== "all") {
      list = list.filter((e) => e.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q) ||
          e.userEmail.toLowerCase().includes(q)
      );
    }
    return list;
  }, [entrepreneurs, search, statusFilter]);

  const handleToggleStatus = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "paused" : "active";
    store.setEntrepreneurStatus(id, newStatus);
    setRefreshKey((k) => k + 1);
    toast.success(newStatus === "active" ? "Emprendimiento activado" : "Emprendimiento pausado");
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`¿Seguro que querés eliminar "${name}"? Se borrarán todos sus productos.`)) return;
    store.deleteEntrepreneur(id);
    setRefreshKey((k) => k + 1);
    toast.success("Emprendimiento eliminado");
  };

  const handleImpersonate = (userId: string | undefined, name: string) => {
    if (!userId) {
      toast.error("No se encontró usuario asociado");
      return;
    }
    const ok = impersonate(userId);
    if (ok) {
      toast.success(`Impersonando a ${name}`);
      router.push("/admin/dashboard");
    } else {
      toast.error("No se pudo impersonar");
    }
  };

  const statusCounts = useMemo(() => {
    const all = entrepreneurs.length;
    const active = entrepreneurs.filter((e) => e.status === "active").length;
    const paused = entrepreneurs.filter((e) => e.status === "paused").length;
    return { all, active, paused };
  }, [entrepreneurs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Emprendimientos</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Gestión completa de los emprendimientos registrados en la plataforma
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{statusCounts.all}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card className="border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-[oklch(0.65_0.18_150)]">{statusCounts.active}</p>
            <p className="text-xs text-muted-foreground">Activos</p>
          </CardContent>
        </Card>
        <Card className="border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-[oklch(0.70_0.14_60)]">{statusCounts.paused}</p>
            <p className="text-xs text-muted-foreground">Pausados</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, ciudad o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-muted rounded-xl p-1">
          {(["all", "active", "paused"] as StatusFilter[]).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                statusFilter === s
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s === "all" ? `Todos (${statusCounts.all})` : s === "active" ? `Activos (${statusCounts.active})` : `Pausados (${statusCounts.paused})`}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Store className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No se encontraron emprendimientos</p>
          <p className="text-sm">Probá con otro filtro o búsqueda</p>
        </div>
      ) : (
        <div className="border border-border/40 rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Emprendimiento</TableHead>
                <TableHead className="hidden md:table-cell">Ciudad</TableHead>
                <TableHead className="hidden sm:table-cell text-center">Productos</TableHead>
                <TableHead className="hidden lg:table-cell text-center">Vistas</TableHead>
                <TableHead className="hidden lg:table-cell text-center">WA Clics</TableHead>
                <TableHead className="text-center">Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((ent) => (
                <TableRow key={ent.id} className="group">
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{ent.name}</p>
                      <p className="text-xs text-muted-foreground">{ent.userEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {ent.city}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-center">
                    <div className="flex items-center justify-center gap-1 text-sm">
                      <Package className="h-3 w-3 text-muted-foreground" />
                      {ent.productCount}
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-center">
                    <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                      <Eye className="h-3 w-3" />
                      {ent.totalViews.toLocaleString("es-AR")}
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-center">
                    <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                      <MousePointerClick className="h-3 w-3" />
                      {ent.totalClicks}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={ent.status === "active" ? "default" : "secondary"}
                      className={`text-[10px] ${
                        ent.status === "active"
                          ? "bg-[oklch(0.65_0.18_150)]/12 text-[oklch(0.45_0.15_150)] border-[oklch(0.65_0.18_150)]/20"
                          : "bg-[oklch(0.70_0.14_60)]/12 text-[oklch(0.50_0.12_60)] border-[oklch(0.70_0.14_60)]/20"
                      }`}
                    >
                      {ent.status === "active" ? "Activo" : "Pausado"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-0.5">
                      {/* View public */}
                      <a
                        href={`/entrepreneur/${ent.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Ver tienda pública"
                      >
                        <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                      {/* Impersonate */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 cursor-pointer text-primary"
                        title="Impersonar (ver como)"
                        onClick={() => handleImpersonate(ent.userId, ent.name)}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                      </Button>
                      {/* Toggle active/paused */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 cursor-pointer"
                        title={ent.status === "active" ? "Pausar" : "Activar"}
                        onClick={() => handleToggleStatus(ent.id, ent.status)}
                      >
                        {ent.status === "active" ? (
                          <Pause className="h-3.5 w-3.5 text-[oklch(0.70_0.14_60)]" />
                        ) : (
                          <Play className="h-3.5 w-3.5 text-[oklch(0.65_0.18_150)]" />
                        )}
                      </Button>
                      {/* Delete */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 cursor-pointer text-destructive hover:text-destructive"
                        title="Eliminar"
                        onClick={() => handleDelete(ent.id, ent.name)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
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
