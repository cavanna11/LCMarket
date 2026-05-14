import Link from "next/link";
import Image from "next/image";
import type { ProductWithEntrepreneur } from "@/lib/mock/types";

interface ProductCardProps {
  product: ProductWithEntrepreneur;
}

export function ProductCard({ product }: ProductCardProps) {
  const href = `/product/${product.entrepreneur.slug}/${product.slug}`;

  return (
    <Link href={href} className="group block">
      <article className="bg-card rounded-xl overflow-hidden transition-all">
        {/* Imagen */}
        <div className="relative aspect-square overflow-hidden rounded-xl bg-[var(--foam)] border border-border">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground/40">
              <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Datos · estilo marketplace: precio dominante */}
        <div className="pt-3 pb-1 space-y-1">
          {product.price != null ? (
            <p className="text-lg sm:text-xl font-semibold text-foreground leading-tight">
              ${product.price.toLocaleString("es-AR")}
            </p>
          ) : (
            <p className="text-sm font-medium text-muted-foreground">A coordinar</p>
          )}

          <h3 className="text-sm text-foreground/85 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          <p className="text-xs text-muted-foreground truncate pt-0.5">
            {product.entrepreneur.name}
          </p>
        </div>
      </article>
    </Link>
  );
}
