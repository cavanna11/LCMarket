"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { ProductGrid } from "@/components/products/product-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { store } from "@/lib/mock/store";
import { useHydratedStore } from "@/lib/mock/hooks";

const PAGE_SIZE = 20;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default function CategoryPage({ params }: PageProps) {
  const { slug } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const subcategory = searchParams.get("subcategory") ?? undefined;
  const sort = (searchParams.get("sort") ?? undefined) as
    | "price_asc"
    | "price_desc"
    | undefined;
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  const data = useHydratedStore(
    () => {
      const cat = store.getCategoryBySlug(slug);
      const result = store.listProducts({
        category: slug,
        subcategory,
        sort,
        page,
        pageSize: PAGE_SIZE,
      });
      return { cat, result };
    },
    [slug, subcategory, sort, page]
  );

  // Doc title
  useEffect(() => {
    if (!data) return;
    const name = data.cat?.name ?? slug;
    document.title = `${name} · LC Market`;
  }, [data, slug]);

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <ProductGrid products={[]} loading />
      </div>
    );
  }

  const { cat, result } = data;
  const displayName = cat?.name ?? slug;
  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

  const buildSortHref = (next: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    if (next) sp.set("sort", next);
    else sp.delete("sort");
    sp.delete("page");
    return `${pathname}?${sp.toString()}`;
  };
  const buildSubHref = (sub: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    if (sub) sp.set("subcategory", sub);
    else sp.delete("subcategory");
    sp.delete("page");
    return `${pathname}?${sp.toString()}`;
  };
  const buildPageHref = (p: number) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set("page", String(p));
    return `${pathname}?${sp.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Inicio
          </Button>
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">{displayName}</span>
      </div>

      <div className="mb-8">
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold mb-2">
          {displayName}
        </h1>
        {cat?.description && (
          <p className="text-muted-foreground">{cat.description}</p>
        )}
        <p className="text-sm text-muted-foreground mt-2">
          {result.total} {result.total === 1 ? "producto" : "productos"}
        </p>
      </div>

      {cat?.subcategories?.length ? (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Link href={buildSubHref("")}>
            <Badge
              variant={!subcategory ? "default" : "secondary"}
              className="cursor-pointer"
            >
              Todo
            </Badge>
          </Link>
          {cat.subcategories.map((s) => (
            <Link key={s.slug} href={buildSubHref(s.slug)}>
              <Badge
                variant={subcategory === s.slug ? "default" : "secondary"}
                className="cursor-pointer"
              >
                {s.name}
              </Badge>
            </Link>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 mb-6">
        {[
          { value: "", label: "Más recientes" },
          { value: "price_asc", label: "Menor precio" },
          { value: "price_desc", label: "Mayor precio" },
        ].map((s) => {
          const active = (sort ?? "") === s.value;
          return (
            <Link key={s.value} href={buildSortHref(s.value)}>
              <Badge
                variant={active ? "default" : "secondary"}
                className="cursor-pointer"
              >
                {s.label}
              </Badge>
            </Link>
          );
        })}
      </div>

      <ProductGrid products={result.items} />

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          {page > 1 && (
            <Link href={buildPageHref(page - 1)}>
              <Button variant="outline" size="sm">
                Anterior
              </Button>
            </Link>
          )}
          <span className="text-sm text-muted-foreground px-4">
            Página {page} de {totalPages}
          </span>
          {page < totalPages && (
            <Link href={buildPageHref(page + 1)}>
              <Button variant="outline" size="sm">
                Siguiente
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
