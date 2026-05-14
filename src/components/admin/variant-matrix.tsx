"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X } from "lucide-react";

export type VariantData = {
  size: string;
  color: string;
  stock_status: "available" | "low" | "out_of_stock";
};

interface VariantMatrixProps {
  variants: VariantData[];
  onChange: (variants: VariantData[]) => void;
}

const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Único"];
const STOCK_COLORS: Record<string, string> = {
  available: "bg-success/20 text-success border-success/30 hover:bg-success/30",
  low: "bg-warning/20 text-warning border-warning/30 hover:bg-warning/30",
  out_of_stock: "bg-destructive/20 text-destructive border-destructive/30 hover:bg-destructive/30",
};
const STOCK_LABELS: Record<string, string> = {
  available: "✓",
  low: "!",
  out_of_stock: "✕",
};

export function VariantMatrix({ variants, onChange }: VariantMatrixProps) {
  const [newColor, setNewColor] = useState("");

  // Extract unique sizes and colors
  const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))];
  const colors = [...new Set(variants.map((v) => v.color).filter(Boolean))];

  const getVariant = (size: string, color: string) =>
    variants.find((v) => v.size === size && v.color === color);

  const toggleSize = (size: string) => {
    if (sizes.includes(size)) {
      // Remove all variants with this size
      onChange(variants.filter((v) => v.size !== size));
    } else {
      // Add variants for this size with all existing colors (or at least one empty)
      const colorsToAdd = colors.length > 0 ? colors : [""];
      const newVariants = colorsToAdd.map((color) => ({
        size,
        color,
        stock_status: "available" as const,
      }));
      onChange([...variants, ...newVariants]);
    }
  };

  const addColor = () => {
    if (!newColor.trim() || colors.includes(newColor.trim())) return;
    const color = newColor.trim();
    const sizesToAdd = sizes.length > 0 ? sizes : [""];
    const newVariants = sizesToAdd.map((size) => ({
      size,
      color,
      stock_status: "available" as const,
    }));
    onChange([...variants, ...newVariants]);
    setNewColor("");
  };

  const removeColor = (color: string) => {
    onChange(variants.filter((v) => v.color !== color));
  };

  const cycleStockStatus = (size: string, color: string) => {
    const variant = getVariant(size, color);
    if (!variant) {
      // Create variant
      onChange([...variants, { size, color, stock_status: "available" }]);
      return;
    }

    const nextStatus: Record<string, "available" | "low" | "out_of_stock"> = {
      available: "low",
      low: "out_of_stock",
      out_of_stock: "available",
    };

    onChange(
      variants.map((v) =>
        v.size === size && v.color === color
          ? { ...v, stock_status: nextStatus[v.stock_status] }
          : v
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Sizes */}
      <div className="space-y-2">
        <Label>Talles</Label>
        <div className="flex flex-wrap gap-2">
          {PRESET_SIZES.map((size) => (
            <Badge
              key={size}
              variant={sizes.includes(size) ? "default" : "outline"}
              className={`cursor-pointer transition-all ${
                sizes.includes(size) ? "bg-primary text-primary-foreground" : "hover:bg-accent"
              }`}
              onClick={() => toggleSize(size)}
            >
              {size}
            </Badge>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div className="space-y-2">
        <Label>Colores</Label>
        <div className="flex flex-wrap gap-2 mb-2">
          {colors.map((color) => (
            <Badge key={color} variant="secondary" className="gap-1 pr-1">
              {color}
              <button
                onClick={() => removeColor(color)}
                className="ml-1 hover:text-destructive cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2 max-w-xs">
          <Input
            placeholder="Agregar color..."
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addColor())}
            className="h-9"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addColor}
            disabled={!newColor.trim()}
            className="cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Matrix */}
      {sizes.length > 0 && colors.length > 0 && (
        <div className="space-y-2">
          <Label>Matriz de stock</Label>
          <p className="text-xs text-muted-foreground mb-2">
            Hacé clic para cambiar: ✓ Disponible → ! Bajo stock → ✕ Sin stock
          </p>
          <div className="overflow-x-auto">
            <table className="border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-xs font-medium text-muted-foreground text-left">
                    Talle / Color
                  </th>
                  {colors.map((color) => (
                    <th key={color} className="p-2 text-xs font-medium text-center min-w-[80px]">
                      {color}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sizes.map((size) => (
                  <tr key={size}>
                    <td className="p-2 text-sm font-medium">{size}</td>
                    {colors.map((color) => {
                      const variant = getVariant(size, color);
                      const status = variant?.stock_status || "available";
                      return (
                        <td key={`${size}-${color}`} className="p-1 text-center">
                          <button
                            type="button"
                            onClick={() => cycleStockStatus(size, color)}
                            className={`w-full py-1.5 px-3 text-xs font-bold rounded-md border transition-all cursor-pointer ${STOCK_COLORS[status]}`}
                          >
                            {STOCK_LABELS[status]}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
            <span className="flex items-center gap-1"><span className="text-success">✓</span> Disponible</span>
            <span className="flex items-center gap-1"><span className="text-warning">!</span> Bajo stock</span>
            <span className="flex items-center gap-1"><span className="text-destructive">✕</span> Sin stock</span>
          </div>
        </div>
      )}
    </div>
  );
}
