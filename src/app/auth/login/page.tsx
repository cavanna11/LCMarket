"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/mock/auth";
import { isMockMode } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Store, Eye, EyeOff, Loader2, ShieldCheck, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/admin/dashboard";
  const mockAuth = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isMockMode()) {
        // Mock mode login
        const result = await mockAuth.login(email, password);
        if (!result.ok) {
          toast.error(result.error || "Email o contraseña incorrectos");
          return;
        }
        toast.success("¡Bienvenido!");
        router.push(redirect);
      } else {
        // Supabase auth login
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          toast.error(error.message === "Invalid login credentials"
            ? "Email o contraseña incorrectos"
            : error.message);
          return;
        }

        toast.success("¡Bienvenido!");
        router.push(redirect);
        router.refresh();
      }
    } catch {
      toast.error("Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (userId: string, label: string, targetRedirect?: string) => {
    const ok = mockAuth.loginAs(userId);
    if (ok) {
      toast.success(`¡Bienvenido como ${label}!`);
      router.push(targetRedirect ?? redirect);
    } else {
      toast.error("Error al iniciar sesión rápida");
    }
  };

  const mockMode = isMockMode();

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
      <CardHeader className="text-center space-y-4">
        <Link href="/" className="flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Store className="h-5 w-5" />
          </div>
        </Link>
        <div>
          <CardTitle className="text-2xl">Iniciar sesión</CardTitle>
          <CardDescription className="mt-1">
            Accedé al panel de tu emprendimiento
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Contraseña</Label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-primary hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full cursor-pointer" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Ingresando...
              </>
            ) : (
              "Iniciar sesión"
            )}
          </Button>
        </form>

        {/* Quick demo login — only in mock mode */}
        {mockMode && (
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-center text-muted-foreground mb-3">
              Acceso rápido (demo)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs cursor-pointer"
                onClick={() => handleQuickLogin("usr-superadmin", "SuperAdmin", "/admin/super/dashboard")}
              >
                <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                SuperAdmin
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs cursor-pointer"
                onClick={() => handleQuickLogin("usr-laura", "Emprendedor")}
              >
                <ShoppingBag className="h-3.5 w-3.5 mr-1.5" />
                Emprendedor
              </Button>
            </div>
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground mt-6">
          ¿No tenés cuenta?{" "}
          <Link href="/auth/register" className="text-primary hover:underline font-medium">
            Registrate
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
