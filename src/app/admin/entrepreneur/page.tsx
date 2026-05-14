"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/mock/auth";
import { store } from "@/lib/mock/store";
import type { EntrepreneurRow } from "@/lib/mock/types";

const CATEGORY_OPTIONS = ["ropa", "accesorios", "calzado", "hogar", "gastronomia", "servicios"];

export default function EntrepreneurPage() {
  const { session, effectiveUser } = useAuth();
  const [entrepreneur, setEntrepreneur] = useState<EntrepreneurRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Partido de la Costa");
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const userId = effectiveUser?.id ?? session?.user.id;
    if (!userId) return;

    const ent = store.getEntrepreneurByUserId(userId);
    if (ent) {
      setEntrepreneur(ent);
      setName(ent.name || "");
      setDescription(ent.description || "");
      setWhatsappNumber(ent.whatsapp_number || "");
      setInstagramUrl(ent.instagram_url || "");
      setEmail(ent.email || "");
      setCity(ent.city || "Partido de la Costa");
      setCategories(ent.categories || []);
    }
    setLoading(false);
  }, [session, effectiveUser]);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("El nombre es requerido");
      return;
    }

    if (!entrepreneur) return;

    setSaving(true);
    // Simulate async
    await new Promise((r) => setTimeout(r, 300));

    const updated = store.updateEntrepreneur(entrepreneur.id, {
      name,
      description,
      whatsapp_number: whatsappNumber,
      instagram_url: instagramUrl || null,
      email,
      city,
      categories,
    });

    if (updated) {
      setEntrepreneur(updated);
      toast.success("Perfil actualizado correctamente");
    } else {
      toast.error("Error al guardar");
    }

    setSaving(false);
  };

  const toggleCategory = (cat: string) => {
    setCategories((prev) =>
      prev.includes(cat)
        ? prev.filter((c) => c !== cat)
        : [...prev, cat]
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Mi Emprendimiento</h1>
        <p className="text-muted-foreground mt-1">
          Editá la información de tu emprendimiento
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Info */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader>
            <CardTitle className="text-lg">Información básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del emprendimiento *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Coastal Vibes"
                maxLength={255}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contá de qué se trata tu emprendimiento..."
                rows={4}
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground">{description.length}/1000</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">Ciudad</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Partido de la Costa"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader>
            <CardTitle className="text-lg">Contacto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp *</Label>
              <Input
                id="whatsapp"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+5491112345678"
              />
              <p className="text-xs text-muted-foreground">
                Formato: +54 + código de área + número (sin espacios ni guiones)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/tu-emprendimiento"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Categories */}
        <Card className="border-border/50 bg-card/50 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Categorías</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Seleccioná las categorías de productos que vendés
            </p>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((cat) => (
                <Badge
                  key={cat}
                  variant={categories.includes(cat) ? "default" : "outline"}
                  className={`cursor-pointer transition-colors capitalize ${
                    categories.includes(cat)
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-accent"
                  }`}
                  onClick={() => toggleCategory(cat)}
                >
                  {cat}
                  {categories.includes(cat) && <X className="h-3 w-3 ml-1" />}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="cursor-pointer">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Guardar cambios
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
