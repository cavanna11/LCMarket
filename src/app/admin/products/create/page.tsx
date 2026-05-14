"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Loader2, ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import slugify from "slugify";
import { VariantMatrix, type VariantData } from "@/components/admin/variant-matrix";
import { ImageUpload } from "@/components/admin/image-upload";
import Link from "next/link";

const CATEGORIES = [
  { value: "ropa", label: "Ropa" },
  { value: "accesorios", label: "Accesorios" },
  { value: "calzado", label: "Calzado" },
  { value: "hogar", label: "Hogar" },
  { value: "alimentos", label: "Alimentos" },
  { value: "belleza", label: "Belleza" },
  { value: "arte", label: "Arte" },
  { value: "otro", label: "Otro" },
];

export default function CreateProductPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [variants, setVariants] = useState<VariantData[]>([]);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("El nombre es requerido");
      return;
    }
    if (!category) {
      toast.error("La categoría es requerida");
      return;
    }

    setSaving(true);
    try {
      const slug = slugify(name, { lower: true, strict: true });

      // 1. Create product
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description,
          price: price || null,
          category,
          subcategory: subcategory || null,
          image_url: imageUrl,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Error al crear producto");
        return;
      }

      const { data: product } = await res.json();

      // 2. Create variants if any
      if (variants.length > 0) {
        await fetch(`/api/products/${product.id}/variants`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variants }),
        });
      }

      toast.success("Producto creado correctamente");
      router.push("/admin/products");
    } catch {
      toast.error("Error al crear producto");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/products">
          <Button variant="ghost" size="icon" className="cursor-pointer">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Crear producto</h1>
          <p className="text-muted-foreground mt-1">
            Completá los datos del nuevo producto
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column — Product Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg">Información del producto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Remera Rayada Manga Corta"
                  maxLength={255}
                />
                {name && (
                  <p className="text-xs text-muted-foreground">
                    Slug: {slugify(name, { lower: true, strict: true })}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describí tu producto..."
                  rows={4}
                  maxLength={1000}
                />
                <p className="text-xs text-muted-foreground">{description.length}/1000</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Precio (ARS)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="2500"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Categoría *</Label>
                  <Select value={category} onValueChange={(val) => setCategory(val || "")}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subcategory">Subcategoría (opcional)</Label>
                <Input
                  id="subcategory"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="Ej: remeras, pantalones, mochilas..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Variants */}
          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg">Variantes (talles y colores)</CardTitle>
            </CardHeader>
            <CardContent>
              <VariantMatrix variants={variants} onChange={setVariants} />
            </CardContent>
          </Card>
        </div>

        {/* Right Column — Image & Actions */}
        <div className="space-y-6">
          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg">Imagen</CardTitle>
            </CardHeader>
            <CardContent>
              <ImageUpload value={imageUrl} onChange={setImageUrl} />
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50">
            <CardContent className="pt-6">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="w-full cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Crear producto
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
