"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/mock/auth";
import {
  LayoutDashboard,
  Users,
  Package,
  Tags,
  LogOut,
  ShieldCheck,
  Globe,
  Menu,
  X,
  BarChart3,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const navItems = [
  { href: "/admin/super/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/super/entrepreneurs", label: "Emprendimientos", icon: Users },
  { href: "/admin/super/products", label: "Productos", icon: Package },
  { href: "/admin/super/categories", label: "Categorías", icon: Tags },
  { href: "/admin/super/analytics", label: "Analytics", icon: BarChart3 },
];

export function SuperAdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, session } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Sesión cerrada");
    router.push("/");
  };

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <Link href="/admin/super/dashboard" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[oklch(0.85_0.16_85)] to-[oklch(0.75_0.18_65)] shadow-lg shadow-[oklch(0.85_0.16_85)]/20">
            <ShieldCheck className="h-4.5 w-4.5 text-[oklch(0.15_0.04_80)]" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white/95 leading-tight">
              LC Market
            </span>
            <span className="text-[10px] text-white/40 font-medium">
              SuperAdmin
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${
                active
                  ? "bg-white/12 text-[oklch(0.90_0.14_85)] shadow-sm"
                  : "text-white/55 hover:text-white/85 hover:bg-white/7"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[oklch(0.85_0.16_85)]" : ""}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/10 space-y-1">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/45 hover:text-white/75 hover:bg-white/7 rounded-xl transition-colors"
        >
          <Globe className="h-4 w-4 shrink-0" />
          Ver sitio público
        </Link>
        <div className="flex items-center gap-3 px-3 py-2 text-xs text-white/30">
          <div className="h-6 w-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white/60">
            {session?.user.name?.charAt(0) ?? "S"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white/60 truncate font-medium">{session?.user.name}</div>
            <div className="text-white/30 truncate">{session?.user.email}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-white/45 hover:text-white/75 hover:bg-white/7 rounded-xl transition-colors cursor-pointer"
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
        className="fixed top-4 left-4 z-50 md:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-[oklch(0.18_0.03_260)] border border-white/10 cursor-pointer text-white/70"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static z-40 h-full w-64 bg-[oklch(0.16_0.025_260)] shrink-0 transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
