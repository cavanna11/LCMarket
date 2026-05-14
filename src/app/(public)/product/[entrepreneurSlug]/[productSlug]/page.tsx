"use client";

import { use, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ImageGallery } from "@/components/products/image-gallery";
import { ProductGrid } from "@/components/products/product-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Store, Tag } from "lucide-react";
import { InstagramIcon } from "@/components/icons";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";
import { ProductVariantSelector } from "./variant-selector";

type PageProps = {
  params: Promise<{ entrepreneurSlug: string; productSlug: string }>;
};

export default function ProductPage({ params }: PageProps) {
  const { entrepreneurSlug, productSlug } = use(params);

  const data = useHydratedStore(
    () => {
      const product = store.getProductFull(entrepreneurSlug, productSlug);
      if (!product) return { product: null, related: [] };
      const related = store
        .listProducts({
          category: product.category,
          pageSize: 5,
        })
        .items.filter((p) => p.id !== product.id)
        .slice(0, 4);
      return { product, related };
    },
    [entrepreneurSlug, productSlug]
  );

  // Registrar vista
  useEffect(() => {
    if (data?.product) {
      store.recordView(data.product.id);
      document.title = `${data.product.name} · LC Market`;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.product?.id]);

  if (data && !data.product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-heading text-3xl font-semibold mb-3">Producto no encontrado</h1>
        <p className="text-muted-foreground mb-6">
          El producto fue removido o el link es incorrecto.
        </p>
        <Link href="/search">
          <Button>Ver el catálogo</Button>
        </Link>
      </div>
    );
  }

  const product = data?.product;
  const related = data?.related ?? [];

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-square bg-secondary rounded-2xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 bg-secondary rounded animate-pulse" />
            <div className="h-4 w-full bg-secondary rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-secondary rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const sizes = [...new Set(product.variants.map((v) => v.size).filter(Boolean))] as string[];
  const colors = [...new Set(product.variants.map((v) => v.color).filter(Boolean))] as string[];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-2 mb-6 text-sm">
        <Link href="/">
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Inicio
          </Button>
        </Link>
        <span className="text-muted-foreground">/</span>
        <Link href={`/category/${product.category}`} className="text-muted-foreground hover:text-foreground transition-colors">
          {product.category}
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="font-medium truncate max-w-[200px]">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        <div className="animate-fade-in-up">
          <ImageGallery
            mainImage={product.image_url}
            images={product.image_urls ?? []}
            alt={product.name}
          />
        </div>

        <div className="space-y-5 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              <Tag className="h-3 w-3 mr-1" />
              {product.category}
            </Badge>
            {product.subcategory && (
              <Badge variant="outline">{product.subcategory}</Badge>
            )}
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl font-semibold leading-tight">
            {product.name}
          </h1>

          {product.price && (
            <p className="text-3xl font-semibold text-foreground">
              ${product.price.toLocaleString("es-AR")}
            </p>
          )}

          {product.description && (
            <p className="text-foreground/70 leading-relaxed">{product.description}</p>
          )}

          <Separator />

          <ProductVariantSelector
            sizes={sizes}
            colors={colors}
            variants={product.variants}
            productName={product.name}
            phoneNumber={product.entrepreneur.whatsapp_number}
            productId={product.id}
            price={product.price}
          />

          <Separator />

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-secondary/60 border border-border">
            <Link href={`/entrepreneur/${product.entrepreneur.slug}`}>
              <div className="relative h-12 w-12 rounded-2xl overflow-hidden bg-accent shrink-0">
                {product.entrepreneur.profile_image_url ? (
                  <Image
                    src={product.entrepreneur.profile_image_url}
                    alt={product.entrepreneur.name}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Store className="h-5 w-5 text-primary" />
                  </div>
                )}
              </div>
            </Link>
            <div className="flex-1 min-w-0">
              <Link
                href={`/entrepreneur/${product.entrepreneur.slug}`}
                className="font-semibold text-sm hover:text-primary transition-colors"
              >
                {product.entrepreneur.name}
              </Link>
              <p className="text-xs text-muted-foreground">
                Emprendimiento local · {product.entrepreneur.city}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {product.entrepreneur.instagram_url && (
                <a href={product.entrepreneur.instagram_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                    <InstagramIcon className="h-4 w-4" />
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-heading text-2xl font-semibold mb-6">Productos relacionados</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
