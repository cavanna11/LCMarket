"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/mock/auth";
import {
  LayoutDashboard,
  Package,
  Store,
  Plus,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface AdminSidebarProps {
  entrepreneurName: string;
  entrepreneurSlug: string;
  isSuperAdmin?: boolean;
  isImpersonating?: boolean;
}

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/entrepreneur", label: "Mi Emprendimiento", icon: Store },
  { href: "/admin/products", label: "Productos", icon: Package },
  { href: "/admin/products/create", label: "Crear Producto", icon: Plus },
];

export function AdminSidebar({
  entrepreneurName,
  entrepreneurSlug,
  isSuperAdmin = false,
  isImpersonating = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Sesión cerrada");
    router.push("/");
  };

  const isActive = (href: string) => {
    if (href === "/admin/products/create") return pathname === href;
    if (href === "/admin/products") return pathname.startsWith(href) && !pathname.includes("create");
    return pathname === href || pathname.startsWith(href + "/");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`p-4 border-b border-sidebar-border ${isImpersonating ? "mt-8 md:mt-0" : ""}`}>
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Store className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold leading-tight truncate max-w-[160px]">
              {entrepreneurName}
            </span>
            <span className="text-[10px] text-sidebar-foreground/50">Panel de administración</span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                isActive(item.href)
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border space-y-1">
        {/* SuperAdmin link */}
        {isSuperAdmin && (
          <Link
            href="/admin/super/dashboard"
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-[oklch(0.85_0.16_85)] hover:bg-sidebar-accent/50 rounded-lg transition-colors font-medium"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Panel SuperAdmin
          </Link>
        )}
        {entrepreneurSlug && (
          <a
            href={`/entrepreneur/${entrepreneurSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-lg transition-colors"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            Ver mi tienda
          </a>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className={`fixed ${isImpersonating ? "top-12" : "top-4"} left-4 z-50 md:hidden flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar border border-sidebar-border cursor-pointer`}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static z-40 h-full w-64 bg-sidebar border-r border-sidebar-border shrink-0 transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
