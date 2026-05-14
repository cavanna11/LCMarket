"use client";

import { useAuth } from "@/lib/mock/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SuperAdminSidebar } from "@/components/admin/super-sidebar";
import { Loader2 } from "lucide-react";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, loading, hasRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!session) {
        router.push("/auth/login?redirect=/admin/super/dashboard");
      } else if (!hasRole("superadmin")) {
        router.push("/admin/dashboard");
      }
    }
  }, [loading, session, hasRole, router]);

  if (loading || !session || !hasRole("superadmin")) {
    return (
      <div className="flex h-screen items-center justify-center bg-[oklch(0.14_0.02_260)]">
        <Loader2 className="h-8 w-8 animate-spin text-[oklch(0.85_0.16_85)]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <SuperAdminSidebar />
      <main className="flex-1 overflow-y-auto bg-[oklch(0.97_0.005_260)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
