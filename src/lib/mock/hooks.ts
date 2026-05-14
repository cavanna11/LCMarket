"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// Internal state refs (mirrored from store.ts — we read the module-level cache vars
// indirectly by calling store.list* inside hooks, which is safe after hydration).
// The subscribe/snapshot pattern here just triggers re-renders when the store
// emits "lcmarket:store-update".

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener("lcmarket:store-update", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("lcmarket:store-update", handler);
    window.removeEventListener("storage", handler);
  };
}

let _version = 0;

function getSnapshot() {
  return _version;
}

function getServerSnapshot() {
  return 0;
}

// Listen for updates to increment the version counter
if (typeof window !== "undefined") {
  window.addEventListener("lcmarket:store-update", () => {
    _version++;
  });
}

export function useStoreVersion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Hook que se asegura de leer el store después del primer render
 * (evita mismatch de hidratación en SSR).
 */
export function useHydratedStore<T>(read: () => T, deps: unknown[] = []): T | null {
  const [value, setValue] = useState<T | null>(null);
  const version = useStoreVersion();
  useEffect(() => {
    setValue(read());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps]);
  return value;
}
