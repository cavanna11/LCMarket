"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { WhatsAppButton } from "@/components/products/whatsapp-button";
import { Check, Package } from "lucide-react";
import { store } from "@/lib/mock/store";
import type { ProductVariantRow } from "@/lib/mock/types";
import { getColorStyle, needsBorder } from "@/lib/colors";

interface ProductVariantSelectorProps {
  sizes: string[];
  colors: string[];
  variants: ProductVariantRow[];
  productName: string;
  phoneNumber: string;
  productId: string;
  price?: number | null;
}

const STOCK_LABELS: Record<string, { label: string; className: string }> = {
  available: {
    label: "Disponible",
    className: "bg-success/10 text-success border-success/30",
  },
  low: {
    label: "Últimas unidades",
    className: "bg-warning/15 text-warning-foreground border-warning/40",
  },
  out_of_stock: {
    label: "Sin stock",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

export function ProductVariantSelector({
  sizes,
  colors,
  variants,
  productName,
  phoneNumber,
  productId,
  price,
}: ProductVariantSelectorProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(sizes[0] ?? null);
  const [selectedColor, setSelectedColor] = useState<string | null>(colors[0] ?? null);

  const findVariant = (size: string | null, color: string | null) =>
    variants.find(
      (v) =>
        (size ? v.size === size : !v.size) &&
        (color ? v.color === color : !v.color)
    );

  // Mapas de disponibilidad para deshabilitar combos sin stock
  const sizeAvailability = useMemo(() => {
    const map = new Map<string, "available" | "low" | "out_of_stock">();
    sizes.forEach((s) => {
      const matches = variants.filter((v) => v.size === s);
      if (matches.length === 0) return;
      const allOut = matches.every((v) => v.stock_status === "out_of_stock");
      const someLow = matches.some((v) => v.stock_status === "low");
      map.set(s, allOut ? "out_of_stock" : someLow ? "low" : "available");
    });
    return map;
  }, [sizes, variants]);

  const colorAvailability = useMemo(() => {
    const map = new Map<string, "available" | "low" | "out_of_stock">();
    colors.forEach((c) => {
      // si hay talle seleccionado, miramos solo ese combo. Sino, agregamos todos los del color.
      const matches = variants.filter(
        (v) =>
          v.color === c &&
          (!selectedSize || !v.size || v.size === selectedSize)
      );
      if (matches.length === 0) {
        // si seleccion no aplica, intentar global
        const global = variants.filter((v) => v.color === c);
        if (global.length === 0) return;
        const allOut = global.every((v) => v.stock_status === "out_of_stock");
        map.set(c, allOut ? "out_of_stock" : "available");
        return;
      }
      const allOut = matches.every((v) => v.stock_status === "out_of_stock");
      const someLow = matches.some((v) => v.stock_status === "low");
      map.set(c, allOut ? "out_of_stock" : someLow ? "low" : "available");
    });
    return map;
  }, [colors, variants, selectedSize]);

  const currentVariant = findVariant(selectedSize, selectedColor);
  const currentStatus = currentVariant?.stock_status || "available";
  const statusInfo = STOCK_LABELS[currentStatus] || STOCK_LABELS.available;
  const hasVariants = sizes.length > 0 || colors.length > 0;

  return (
    <div className="space-y-5" onClick={() => store.recordView(productId)}>
      {sizes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-sm font-medium">Talle</label>
            {selectedSize && (
              <span className="text-xs text-muted-foreground">
                Seleccionado: <span className="font-medium text-foreground">{selectedSize}</span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const status = sizeAvailability.get(size) ?? "available";
              const isOut = status === "out_of_stock";
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  disabled={isOut}
                  aria-pressed={isSelected}
                  className={`relative px-4 min-w-[3rem] h-10 text-sm font-medium rounded-xl border transition-all cursor-pointer ${
                    isOut
                      ? "border-border/60 bg-muted/40 text-muted-foreground/60 line-through cursor-not-allowed"
                      : isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm shadow-primary/10"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/40"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {colors.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-sm font-medium">Color</label>
            {selectedColor && (
              <span className="text-xs text-muted-foreground">
                Seleccionado: <span className="font-medium text-foreground">{selectedColor}</span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {colors.map((color) => {
              const status = colorAvailability.get(color) ?? "available";
              const isOut = status === "out_of_stock";
              const isSelected = selectedColor === color;
              const swatchStyle = getColorStyle(color);
              const border = needsBorder(color);
              return (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  disabled={isOut}
                  title={`${color}${isOut ? " · sin stock" : ""}`}
                  aria-label={color}
                  aria-pressed={isSelected}
                  className={`group relative h-11 w-11 rounded-full shrink-0 transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ring-offset-background ${
                    isSelected
                      ? "ring-2 ring-primary ring-offset-2"
                      : "hover:scale-105"
                  } ${isOut ? "opacity-40 cursor-not-allowed hover:scale-100" : ""}`}
                >
                  <span
                    className={`block h-full w-full rounded-full ${
                      border ? "border border-border/80 inset-shadow" : ""
                    }`}
                    style={{ background: swatchStyle }}
                  />
                  {isSelected && !isOut && (
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <Check
                        className={`h-5 w-5 drop-shadow ${
                          border ? "text-foreground" : "text-white"
                        }`}
                        strokeWidth={3}
                      />
                    </span>
                  )}
                  {isOut && (
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="block h-[2px] w-7 bg-foreground/60 rotate-45 rounded-full" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {hasVariants && (
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-muted-foreground" />
          <Badge variant="outline" className={statusInfo.className}>
            {statusInfo.label}
          </Badge>
        </div>
      )}

      <div onClick={() => store.recordWhatsappClick(productId)} className="hidden sm:block">
        <WhatsAppButton
          phoneNumber={phoneNumber}
          productName={productName}
          size={selectedSize || undefined}
          color={selectedColor || undefined}
          variant="large"
        />
      </div>

      {/* Sticky CTA mobile */}
      <div
        className="sm:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur-md px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-4px_24px_-12px_rgba(0,0,0,0.18)]"
      >
        <div className="flex items-center gap-3">
          <div className="flex flex-col flex-1 min-w-0">
            {price ? (
              <span className="font-semibold text-base leading-none">
                ${price.toLocaleString("es-AR")}
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">Coordinar precio</span>
            )}
            {(selectedSize || selectedColor) && (
              <span className="text-[11px] text-muted-foreground mt-1 truncate">
                {[selectedSize, selectedColor].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>
          <div onClick={() => store.recordWhatsappClick(productId)} className="shrink-0">
            <WhatsAppButton
              phoneNumber={phoneNumber}
              productName={productName}
              size={selectedSize || undefined}
              color={selectedColor || undefined}
              variant="large"
              className="block"
            />
          </div>
        </div>
      </div>
      {/* Espacio para que el contenido no quede tapado por el sticky en mobile */}
      <div aria-hidden className="sm:hidden h-20" />
    </div>
  );
}
