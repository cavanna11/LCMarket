"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AuthSession, DemoUser, UserRole } from "./types";
import { store } from "./store";

const AUTH_KEY = "lcmarket.auth.v1";

type AuthContextValue = {
  session: AuthSession;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginAs: (userId: string) => boolean; // alias rápido para botones demo
  logout: () => void;
  register: (input: {
    name: string;
    email: string;
    password: string;
    whatsapp_number: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  // Impersonación: el superadmin "se loguea como" otro usuario
  impersonate: (userId: string) => boolean;
  stopImpersonating: () => void;
  // Helpers
  effectiveUser: DemoUser | null;
  isImpersonating: boolean;
  hasRole: (role: UserRole | UserRole[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readSession(): AuthSession {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

function writeSession(s: AuthSession) {
  if (typeof window === "undefined") return;
  if (s) localStorage.setItem(AUTH_KEY, JSON.stringify(s));
  else localStorage.removeItem(AUTH_KEY);
  window.dispatchEvent(new Event("lcmarket:auth-update"));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession>(null);
  const [loading, setLoading] = useState(true);

  // Hidratar después del mount para evitar mismatch SSR
  useEffect(() => {
    setSession(readSession());
    setLoading(false);
    const onUpdate = () => setSession(readSession());
    window.addEventListener("lcmarket:auth-update", onUpdate);
    window.addEventListener("storage", onUpdate);
    return () => {
      window.removeEventListener("lcmarket:auth-update", onUpdate);
      window.removeEventListener("storage", onUpdate);
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    // Sleep para simular request
    await new Promise((r) => setTimeout(r, 250));
    const user = store.getUserByEmail(email);
    if (!user) return { ok: false, error: "No existe una cuenta con ese email" };
    if (user.password !== password) return { ok: false, error: "Contraseña incorrecta" };
    const next: AuthSession = { user };
    writeSession(next);
    setSession(next);
    return { ok: true };
  }, []);

  const loginAs = useCallback((userId: string) => {
    const user = store.getUserById(userId);
    if (!user) return false;
    const next: AuthSession = { user };
    writeSession(next);
    setSession(next);
    return true;
  }, []);

  const logout = useCallback(() => {
    writeSession(null);
    setSession(null);
  }, []);

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      whatsapp_number: string;
    }) => {
      await new Promise((r) => setTimeout(r, 250));
      const existing = store.getUserByEmail(input.email);
      if (existing) {
        return { ok: false, error: "Ya existe una cuenta con ese email" };
      }
      const user = store.createUser({
        email: input.email,
        password: input.password,
        name: input.name,
        role: "entrepreneur",
      });
      const ent = store.createEntrepreneur({
        name: input.name,
        email: input.email,
        whatsapp_number: input.whatsapp_number,
        user_id: user.id,
      });
      // asociar
      const usersAll = store.listUsers().map((u) =>
        u.id === user.id ? { ...u, entrepreneur_id: ent.id } : u
      );
      // pisar la lista entera para mantener la asociación
      if (typeof window !== "undefined") {
        localStorage.setItem("lcmarket.users.v1", JSON.stringify(usersAll));
        window.dispatchEvent(new Event("lcmarket:store-update"));
      }
      const next: AuthSession = { user: { ...user, entrepreneur_id: ent.id } };
      writeSession(next);
      setSession(next);
      return { ok: true };
    },
    []
  );

  const impersonate = useCallback((userId: string) => {
    const current = readSession();
    if (!current || current.user.role !== "superadmin") return false;
    const target = store.getUserById(userId);
    if (!target) return false;
    const next: AuthSession = {
      user: current.user,
      impersonating: target,
    };
    writeSession(next);
    setSession(next);
    return true;
  }, []);

  const stopImpersonating = useCallback(() => {
    const current = readSession();
    if (!current) return;
    const next: AuthSession = { user: current.user };
    writeSession(next);
    setSession(next);
  }, []);

  const effectiveUser = session?.impersonating ?? session?.user ?? null;

  const hasRole = useCallback(
    (role: UserRole | UserRole[]) => {
      if (!session) return false;
      const u = session.user;
      const roles = Array.isArray(role) ? role : [role];
      return roles.includes(u.role);
    },
    [session]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading,
      login,
      loginAs,
      logout,
      register,
      impersonate,
      stopImpersonating,
      effectiveUser,
      isImpersonating: !!session?.impersonating,
      hasRole,
    }),
    [session, loading, login, loginAs, logout, register, impersonate, stopImpersonating, effectiveUser, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  }
  return ctx;
}
