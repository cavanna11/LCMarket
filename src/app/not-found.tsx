import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Search, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-md animate-fade-in-up">
        <div className="text-8xl font-bold text-primary/20">404</div>
        <h1 className="text-2xl font-bold">Página no encontrada</h1>
        <p className="text-muted-foreground">
          La página que buscás no existe o fue movida.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/">
            <Button variant="outline" className="cursor-pointer">
              <Home className="h-4 w-4 mr-2" />
              Inicio
            </Button>
          </Link>
          <Link href="/search">
            <Button className="cursor-pointer">
              <Search className="h-4 w-4 mr-2" />
              Buscar productos
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
