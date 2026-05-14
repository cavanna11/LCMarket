"use client";

import Image from "next/image";
import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

interface ImageGalleryProps {
  mainImage: string | null;
  images: string[];
  alt: string;
}

export function ImageGallery({ mainImage, images, alt }: ImageGalleryProps) {
  const allImages = [
    ...(mainImage ? [mainImage] : []),
    ...images.filter((img) => img !== mainImage),
  ];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const total = allImages.length;
  const goPrev = useCallback(
    () => setSelectedIndex((i) => (i - 1 + total) % total),
    [total]
  );
  const goNext = useCallback(
    () => setSelectedIndex((i) => (i + 1) % total),
    [total]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxOpen, goPrev, goNext]);

  // Bloquear scroll cuando lightbox abierto
  useEffect(() => {
    if (lightboxOpen) {
      const original = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = original;
      };
    }
  }, [lightboxOpen]);

  if (allImages.length === 0) {
    return (
      <div className="aspect-square rounded-2xl bg-secondary/30 flex items-center justify-center border border-border">
        <svg className="h-20 w-20 text-muted-foreground/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {/* Imagen principal */}
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary border border-border group">
          <Image
            src={allImages[selectedIndex]}
            alt={alt}
            fill
            className="object-cover transition-all duration-300"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />

          {/* Botón zoom */}
          <button
            onClick={() => setLightboxOpen(true)}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-md"
            aria-label="Ampliar imagen"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          {/* Flechas */}
          {total > 1 && (
            <>
              <button
                onClick={goPrev}
                aria-label="Imagen anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-md"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={goNext}
                aria-label="Imagen siguiente"
                className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-white transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-md"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Contador */}
          {total > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white text-xs font-medium">
              {selectedIndex + 1} / {total}
            </div>
          )}
        </div>

        {/* Thumbnails */}
        {total > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {allImages.map((img, index) => (
              <button
                key={index}
                onClick={() => setSelectedIndex(index)}
                aria-label={`Ver imagen ${index + 1}`}
                aria-pressed={index === selectedIndex}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                  index === selectedIndex
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border/50 hover:border-border opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${alt} - miniatura ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center animate-fade-in-up"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
            className="absolute top-4 right-4 h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>

          {total > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Imagen anterior"
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Imagen siguiente"
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="relative w-[min(92vw,90vh)] aspect-square"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={allImages[selectedIndex]}
              alt={alt}
              fill
              className="object-contain"
              sizes="90vw"
              priority
            />
          </div>

          {total > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-white/10 text-white text-sm">
              {selectedIndex + 1} / {total}
            </div>
          )}
        </div>
      )}
    </>
  );
}
