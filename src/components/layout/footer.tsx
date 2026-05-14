import Link from "next/link";
import { Mail } from "lucide-react";
import { Brand } from "@/components/brand";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          <div className="col-span-2 lg:col-span-1 space-y-3">
            <Brand size="md" withTagline />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Catálogo digital de los emprendimientos del Partido de la Costa.
              Comprá local, pedí por WhatsApp.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground/80">Catálogo</h3>
            <ul className="space-y-2">
              <li><Link href="/category/ropa" className="text-sm text-muted-foreground hover:text-primary transition-colors">Ropa</Link></li>
              <li><Link href="/category/calzado" className="text-sm text-muted-foreground hover:text-primary transition-colors">Calzado</Link></li>
              <li><Link href="/category/accesorios" className="text-sm text-muted-foreground hover:text-primary transition-colors">Accesorios</Link></li>
              <li><Link href="/category/hogar" className="text-sm text-muted-foreground hover:text-primary transition-colors">Hogar</Link></li>
              <li><Link href="/category/gastronomia" className="text-sm text-muted-foreground hover:text-primary transition-colors">Gastronomía</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground/80">Emprendedores</h3>
            <ul className="space-y-2">
              <li><Link href="/auth/register" className="text-sm text-muted-foreground hover:text-primary transition-colors">Registrar tienda</Link></li>
              <li><Link href="/auth/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">Iniciar sesión</Link></li>
              <li><Link href="/search" className="text-sm text-muted-foreground hover:text-primary transition-colors">Ver tiendas</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground/80">Contacto</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://instagram.com/lcmarket"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <InstagramIcon className="h-4 w-4" />
                  @lcmarket
                </a>
              </li>
              <li>
                <a
                  href="mailto:hola@lcmarket.ar"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  hola@lcmarket.ar
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} LC Market · Partido de la Costa, Buenos Aires
          </p>
          <p className="text-xs text-muted-foreground">
            Hecho con cariño en la costa atlántica.
          </p>
        </div>
      </div>
    </footer>
  );
}
