"use client";

import { useAuth } from "@/lib/mock/auth";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { AdminSidebar } from "@/components/admin/sidebar";
import { Loader2 } from "lucide-react";
import { store } from "@/lib/mock/store";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, loading, effectiveUser, hasRole, isImpersonating, stopImpersonating } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !session) {
      router.push("/auth/login?redirect=/admin/dashboard");
    }
  }, [loading, session, router]);

  // If superadmin enters regular admin without impersonating, offer to go to super panel
  // (but allow if impersonating)

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If under /admin/super, the super layout will handle rendering
  if (pathname.startsWith("/admin/super")) {
    return <>{children}</>;
  }

  const entrepreneur = store.getEntrepreneurByUserId(
    effectiveUser?.id ?? session.user.id
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Impersonation Banner */}
      {isImpersonating && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-[oklch(0.70_0.18_50)] text-[oklch(0.15_0.05_50)] px-4 py-1.5 text-center text-xs font-semibold flex items-center justify-center gap-2">
          <span>👁 Impersonando: {effectiveUser?.name}</span>
          <button
            onClick={() => {
              stopImpersonating();
              router.push("/admin/super/entrepreneurs");
            }}
            className="underline font-bold hover:no-underline cursor-pointer"
          >
            Volver a SuperAdmin
          </button>
        </div>
      )}

      <AdminSidebar
        entrepreneurName={entrepreneur?.name || effectiveUser?.name || "Mi Emprendimiento"}
        entrepreneurSlug={entrepreneur?.slug || ""}
        isSuperAdmin={hasRole("superadmin")}
        isImpersonating={isImpersonating}
      />
      <main className={`flex-1 overflow-y-auto bg-background ${isImpersonating ? "pt-8" : ""}`}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
