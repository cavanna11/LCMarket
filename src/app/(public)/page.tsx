"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ProductGrid } from "@/components/products/product-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Shirt,
  Footprints,
  ShoppingBag,
  Home,
  UtensilsCrossed,
  Sparkles,
  ArrowRight,
  Store,
  MessageCircle,
} from "lucide-react";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Shirt,
  Footprints,
  ShoppingBag,
  Home,
  UtensilsCrossed,
  Sparkles,
};

export default function HomePage() {
  const router = useRouter();
  const [heroQuery, setHeroQuery] = useState("");

  const data = useHydratedStore(() => ({
    categories: store.listCategories(),
    products: store.listProducts({ pageSize: 8, sort: "newest" }).items,
    featuredEnts: store.listEntrepreneurs().slice(0, 6),
    totalEnts: store.listEntrepreneurs().length,
    totalProducts: store.listProducts({ pageSize: 1000 }).total,
  }));

  const categories = data?.categories ?? [];
  const products = data?.products ?? [];
  const featuredEnts = data?.featuredEnts ?? [];

  const onHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <div className="flex flex-col bg-background">
      {/* HERO — blanco, buscador protagonista */}
      <section className="relative">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="text-center animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--foam)] text-[oklch(0.40_0.10_230)] text-xs font-medium mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Partido de la Costa · Argentina
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight mb-4">
              Productos de la costa, <span className="text-primary">a un mensaje de distancia</span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
              Descubrí ropa, accesorios y más de los emprendedores locales.
              Pedís directo por WhatsApp.
            </p>

            <form onSubmit={onHeroSubmit} className="relative max-w-2xl mx-auto">
              <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                type="search"
                placeholder="Buscar remera, mochila, sombrero…"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                className="h-14 pl-14 pr-32 text-base bg-card border-border rounded-full shadow-sm focus-visible:ring-primary/40"
              />
              <Button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-10 px-5 rounded-full"
              >
                Buscar
              </Button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-7 text-xs sm:text-sm text-muted-foreground">
              <span>
                <strong className="text-foreground">{data?.totalEnts ?? "—"}+</strong> emprendimientos
              </span>
              <span className="hidden sm:inline">·</span>
              <span>
                <strong className="text-foreground">{data?.totalProducts ?? "—"}</strong> productos
              </span>
              <span className="hidden sm:inline">·</span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                Pedidos por WhatsApp
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORÍAS — tiles limpios */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-end justify-between mb-7">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold">Categorías</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Encontrá lo que buscás por rubro.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-3 stagger-children">
            {categories.map((category) => {
              const Icon = ICON_MAP[category.icon_name ?? ""] ?? ShoppingBag;
              return (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="group flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-[var(--foam)] transition-all"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--foam)] text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-center text-foreground/85 group-hover:text-foreground">
                    {category.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ÚLTIMOS PRODUCTOS — grid grande */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold">Recién llegados</h2>
              <p className="text-sm text-muted-foreground mt-1">Lo último cargado al catálogo.</p>
            </div>
            <Link href="/search" className="hidden sm:block">
              <Button variant="ghost" size="sm" className="group text-primary hover:text-primary">
                Ver todos
                <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <ProductGrid products={products} loading={data === null} />

          <div className="sm:hidden mt-6 text-center">
            <Link href="/search">
              <Button variant="outline" className="rounded-full">
                Ver todos los productos
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* EMPRENDIMIENTOS DESTACADOS */}
      {featuredEnts.length > 0 && (
        <section className="border-t border-border section-soft">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-end justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold">Tiendas destacadas</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Conocé las marcas detrás de los productos.
                </p>
              </div>
              <Link href="/search" className="hidden sm:block">
                <Button variant="ghost" size="sm" className="group text-primary hover:text-primary">
                  Ver todas
                  <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 stagger-children">
              {featuredEnts.map((ent) => (
                <Link key={ent.id} href={`/entrepreneur/${ent.slug}`} className="group">
                  <div className="flex items-center gap-3 p-3 sm:p-4 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all">
                    <div className="relative h-12 w-12 sm:h-14 sm:w-14 rounded-full overflow-hidden bg-[var(--foam)] shrink-0 ring-1 ring-border">
                      {ent.profile_image_url ? (
                        <Image
                          src={ent.profile_image_url}
                          alt={ent.name}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Store className="h-5 w-5 text-primary" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm sm:text-[15px] truncate group-hover:text-primary transition-colors">
                        {ent.name}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {ent.categories.slice(0, 3).join(" · ")}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA emprendedores — banner suave */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-[var(--sand)] text-[oklch(0.45_0.13_75)] shrink-0">
              <Store className="h-8 w-8 sm:h-9 sm:w-9" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-xl sm:text-2xl font-semibold mb-1.5">
                ¿Tenés un emprendimiento?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-xl">
                Cargá tus productos en minutos, mostrá tu marca a toda la costa
                y recibí pedidos por WhatsApp. Es gratis para empezar.
              </p>
            </div>
            <Link href="/auth/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto rounded-full h-11 px-6">
                Registrar mi tienda
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
