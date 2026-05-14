"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, Pencil, ExternalLink, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/mock/auth";
import { store } from "@/lib/mock/store";
import type { ProductRow } from "@/lib/mock/types";

export default function ProductsListPage() {
  const { session, effectiveUser } = useAuth();
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [entrepreneurSlug, setEntrepreneurSlug] = useState("");

  const loadProducts = useCallback(() => {
    const userId = effectiveUser?.id ?? session?.user.id;
    if (!userId) return;

    const entrepreneur = store.getEntrepreneurByUserId(userId);
    if (!entrepreneur) {
      setLoading(false);
      return;
    }
    setEntrepreneurSlug(entrepreneur.slug);

    const result = store.listProducts({
      entrepreneur_id: entrepreneur.id,
      pageSize: 1000,
    });
    // We need all products including inactive — get them from mock store directly
    const allEntProducts = (store as any).listProducts
      ? result.items.map((p: any) => ({ ...p }))
      : [];
    setProducts(allEntProducts);
    setLoading(false);
  }, [session, effectiveUser]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleToggleActive = (productId: string, currentActive: boolean) => {
    store.updateProduct(productId, { is_active: !currentActive });
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, is_active: !currentActive } : p))
    );
    toast.success(currentActive ? "Producto desactivado" : "Producto activado");
  };

  const handleDelete = (productId: string) => {
    if (!confirm("¿Seguro que querés eliminar este producto?")) return;
    store.deleteProduct(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    toast.success("Producto eliminado");
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Productos</h1>
          <p className="text-muted-foreground mt-1">
            {products.length} {products.length === 1 ? "producto" : "productos"}
          </p>
        </div>
        <Link href="/admin/products/create">
          <Button className="cursor-pointer">
            <Plus className="h-4 w-4 mr-2" />
            Crear producto
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre o categoría..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {products.length === 0
            ? "Todavía no tenés productos. ¡Creá tu primero!"
            : "No se encontraron productos."}
        </div>
      ) : (
        <div className="border border-border/50 rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Producto</TableHead>
                <TableHead className="hidden sm:table-cell">Categoría</TableHead>
                <TableHead className="hidden md:table-cell">Precio</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="font-medium text-sm">{product.name}</div>
                    <div className="text-xs text-muted-foreground sm:hidden">{product.category}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant="secondary" className="text-xs capitalize">
                      {product.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {product.price
                      ? `$${Number(product.price).toLocaleString("es-AR")}`
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={product.is_active ? "default" : "secondary"}
                      className={`text-xs cursor-pointer ${
                        product.is_active
                          ? "bg-success/10 text-success border-success/20"
                          : ""
                      }`}
                      onClick={() => handleToggleActive(product.id, product.is_active)}
                    >
                      {product.is_active ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/products/${product.id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <a
                        href={`/product/${entrepreneurSlug}/${product.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive cursor-pointer"
                        onClick={() => handleDelete(product.id)}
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
