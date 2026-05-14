"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Search,
  Menu,
  ShoppingBag,
  Store,
  LogIn,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Brand } from "@/components/brand";
import { useAuth } from "@/lib/mock/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const categoryLinks = [
  { href: "/category/ropa", label: "Ropa" },
  { href: "/category/calzado", label: "Calzado" },
  { href: "/category/accesorios", label: "Accesorios" },
  { href: "/category/hogar", label: "Hogar" },
  { href: "/category/gastronomia", label: "Gastronomía" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout, effectiveUser, isImpersonating, stopImpersonating } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [autoFocusSearch, setAutoFocusSearch] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const isSuperAdmin = session?.user.role === "superadmin";
  const isEntrepreneur = (effectiveUser?.role ?? session?.user.role) === "entrepreneur";

  return (
    <>
      {isImpersonating && (
        <div className="bg-coral text-white text-xs sm:text-sm py-2 px-4 flex items-center justify-center gap-3">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            Estás impersonando a <strong>{effectiveUser?.name}</strong>
          </span>
          <button
            onClick={stopImpersonating}
            className="underline underline-offset-2 hover:text-white/80 cursor-pointer"
          >
            Salir
          </button>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-background border-b border-border">
        {/* Fila principal */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center gap-3 sm:gap-6">
            <Brand size="sm" />

            {/* Buscador — protagonista */}
            <form onSubmit={handleSearch} className="flex-1 hidden md:flex max-w-2xl">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Buscar productos, marcas o tiendas…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-11 h-11 bg-card border-border rounded-full focus-visible:ring-primary/30"
                />
              </div>
            </form>

            <div className="flex-1 md:hidden" />

            {/* Acciones derecha */}
            <div className="flex items-center gap-1">
              {!session && (
                <Link href="/auth/login" className="hidden sm:block">
                  <Button variant="ghost" size="sm" className="text-foreground/70">
                    <LogIn className="h-4 w-4 mr-1.5" />
                    Ingresar
                  </Button>
                </Link>
              )}

              {session && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="hidden sm:inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 hover:bg-accent hover:text-accent-foreground rounded-md h-8 px-3 cursor-pointer"
                  >
                    <UserRound className="h-4 w-4 mr-1.5" />
                    <span className="max-w-[120px] truncate">
                      {effectiveUser?.name ?? session.user.name}
                    </span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="font-normal">
                      <div className="text-sm font-medium">
                        {effectiveUser?.name ?? session.user.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {effectiveUser?.email ?? session.user.email}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {isSuperAdmin && !isImpersonating && (
                      <DropdownMenuItem
                        onClick={() => router.push("/admin/super/dashboard")}
                        className="cursor-pointer"
                      >
                        <ShieldCheck className="h-4 w-4 mr-2" />
                        Panel SuperAdmin
                      </DropdownMenuItem>
                    )}
                    {isEntrepreneur && (
                      <DropdownMenuItem
                        onClick={() => router.push("/admin/dashboard")}
                        className="cursor-pointer"
                      >
                        <Store className="h-4 w-4 mr-2" />
                        Mi panel
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => {
                        logout();
                        router.push("/");
                      }}
                      className="cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Cerrar sesión
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Search shortcut mobile */}
              <button
                onClick={() => {
                  setAutoFocusSearch(true);
                  setMobileOpen(true);
                }}
                aria-label="Buscar"
                className="md:hidden flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary cursor-pointer"
              >
                <Search className="h-5 w-5" />
              </button>

              {/* Menú mobile */}
              <Sheet
                open={mobileOpen}
                onOpenChange={(open) => {
                  setMobileOpen(open);
                  if (!open) setAutoFocusSearch(false);
                }}
              >
                <SheetTrigger className="lg:hidden flex items-center justify-center h-10 w-10 rounded-full hover:bg-secondary cursor-pointer">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Menú</span>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 bg-background">
                  <SheetTitle className="sr-only">Menú</SheetTitle>
                  <div className="flex flex-col gap-6 mt-6 px-2">
                    <Brand size="sm" />
                    <form
                      onSubmit={(e) => {
                        handleSearch(e);
                        setMobileOpen(false);
                      }}
                    >
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          type="search"
                          placeholder="Buscar productos…"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          autoFocus={autoFocusSearch}
                          className="pl-10"
                        />
                      </div>
                    </form>

                    <nav className="flex flex-col gap-1">
                      <Link
                        href="/"
                        onClick={() => setMobileOpen(false)}
                        className={`px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                          isActive("/") && pathname === "/"
                            ? "bg-secondary text-foreground"
                            : "text-foreground/70 hover:text-foreground hover:bg-secondary"
                        }`}
                      >
                        Inicio
                      </Link>
                      {categoryLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className={`px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                            isActive(link.href)
                              ? "bg-secondary text-foreground"
                              : "text-foreground/70 hover:text-foreground hover:bg-secondary"
                          }`}
                        >
                          {link.label}
                        </Link>
                      ))}
                      <Link
                        href="/search"
                        onClick={() => setMobileOpen(false)}
                        className={`px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                          isActive("/search")
                            ? "bg-secondary text-foreground"
                            : "text-foreground/70 hover:text-foreground hover:bg-secondary"
                        }`}
                      >
                        Buscar
                      </Link>
                    </nav>

                    <div className="border-t border-border pt-4 space-y-2">
                      {!session && (
                        <Link href="/auth/login" onClick={() => setMobileOpen(false)}>
                          <Button variant="default" className="w-full">
                            <LogIn className="h-4 w-4 mr-2" />
                            Ingresar
                          </Button>
                        </Link>
                      )}
                      {session && isEntrepreneur && (
                        <Link
                          href="/admin/dashboard"
                          onClick={() => setMobileOpen(false)}
                        >
                          <Button variant="default" className="w-full">
                            <Store className="h-4 w-4 mr-2" />
                            Mi panel
                          </Button>
                        </Link>
                      )}
                      {session && isSuperAdmin && !isImpersonating && (
                        <Link
                          href="/admin/super/dashboard"
                          onClick={() => setMobileOpen(false)}
                        >
                          <Button variant="default" className="w-full">
                            <ShieldCheck className="h-4 w-4 mr-2" />
                            SuperAdmin
                          </Button>
                        </Link>
                      )}
                      {!session && (
                        <Link href="/auth/register" onClick={() => setMobileOpen(false)}>
                          <Button variant="outline" className="w-full">
                            <ShoppingBag className="h-4 w-4 mr-2" />
                            Soy emprendedor
                          </Button>
                        </Link>
                      )}
                      {session && (
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => {
                            logout();
                            setMobileOpen(false);
                            router.push("/");
                          }}
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Cerrar sesión
                        </Button>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>

        {/* Categorías horizontales (desktop) — debajo del buscador, tipo ML */}
        <nav className="hidden lg:block border-t border-border/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1 h-10 overflow-x-auto">
              <Link
                href="/"
                className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors ${
                  pathname === "/"
                    ? "text-primary"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                Inicio
              </Link>
              {categoryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors ${
                    isActive(link.href)
                      ? "text-primary"
                      : "text-foreground/60 hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/search"
                className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors ${
                  isActive("/search")
                    ? "text-primary"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                Todos los productos
              </Link>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
