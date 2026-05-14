"use client";

import { use, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ProductGrid } from "@/components/products/product-grid";
import { WhatsAppButton } from "@/components/products/whatsapp-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Store } from "lucide-react";
import { InstagramIcon } from "@/components/icons";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default function EntrepreneurPage({ params }: PageProps) {
  const { slug } = use(params);
  const data = useHydratedStore(
    () => {
      const ent = store.getEntrepreneurBySlug(slug);
      if (!ent || ent.status !== "active") return { ent: null, products: [] };
      const products = store.listProducts({
        entrepreneur_id: ent.id,
        pageSize: 100,
      }).items;
      return { ent, products };
    },
    [slug]
  );

  useEffect(() => {
    if (data?.ent) document.title = `${data.ent.name} · LC Market`;
  }, [data]);

  if (data && !data.ent) {
    // muestra UI de "no encontrado" sin redirigir
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-heading text-3xl font-semibold mb-3">Emprendimiento no encontrado</h1>
        <p className="text-muted-foreground mb-6">
          Quizás lo pausaron o fue eliminado. Probá explorar otros emprendimientos.
        </p>
        <Link href="/search">
          <Button>Ver el catálogo</Button>
        </Link>
      </div>
    );
  }

  const ent = data?.ent;
  const products = data?.products ?? [];

  return (
    <div>
      {/* Cover */}
      <div className="relative h-40 sm:h-52 lg:h-60 bg-[var(--foam)] overflow-hidden border-b border-border">
        {ent?.cover_image_url && (
          <Image
            src={ent.cover_image_url}
            alt={ent.name}
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/0 to-background/30" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-2 mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Inicio
            </Button>
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row items-start gap-6 mb-10 -mt-16 relative">
          <div className="relative h-28 w-28 rounded-3xl overflow-hidden ring-4 ring-background bg-secondary shrink-0 shadow-md">
            {ent?.profile_image_url ? (
              <Image
                src={ent.profile_image_url}
                alt={ent.name}
                fill
                className="object-cover"
                sizes="112px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Store className="h-10 w-10 text-primary" />
              </div>
            )}
          </div>

          <div className="flex-1 space-y-3 sm:pt-12">
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold">{ent?.name ?? "—"}</h1>

            {ent?.description && (
              <p className="text-muted-foreground leading-relaxed max-w-2xl">
                {ent.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {ent?.city && (
                <Badge variant="secondary" className="gap-1">
                  <MapPin className="h-3 w-3" />
                  {ent.city}
                </Badge>
              )}
              {ent?.categories?.map((cat) => (
                <Badge key={cat} variant="outline">
                  {cat}
                </Badge>
              ))}
            </div>

            {ent && (
              <div className="flex items-center gap-3 pt-2">
                <WhatsAppButton
                  phoneNumber={ent.whatsapp_number}
                  entrepreneurName={ent.name}
                />
                {ent.instagram_url && (
                  <a href={ent.instagram_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="rounded-full">
                      <InstagramIcon className="h-4 w-4 mr-1.5" />
                      Instagram
                    </Button>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="font-heading text-2xl font-semibold mb-6">
            Productos {data ? `(${products.length})` : ""}
          </h2>
          <ProductGrid products={products} loading={data === null} />
        </div>
      </div>
    </div>
  );
}
