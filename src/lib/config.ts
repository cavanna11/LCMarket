/**
 * Configuration helpers — detect whether we're running with real Supabase or mock mode.
 *
 * The app auto-detects: if NEXT_PUBLIC_SUPABASE_URL contains "your-supabase" or is empty,
 * we fall back to mock mode. Otherwise, we use Supabase.
 *
 * You can also force a mode via NEXT_PUBLIC_DATA_MODE=mock|supabase.
 */

export type DataMode = "mock" | "supabase";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  // If the env vars are placeholder values or empty, Supabase is not configured
  if (!url || !key) return false;
  if (url.includes("your-supabase") || url.includes("your_supabase")) return false;
  if (key.includes("your_supabase") || key === "your_supabase_anon_key") return false;

  return true;
}

export function getDataMode(): DataMode {
  // Explicit override via env var
  const explicit = process.env.NEXT_PUBLIC_DATA_MODE;
  if (explicit === "mock" || explicit === "supabase") return explicit;

  // Auto-detect
  return isSupabaseConfigured() ? "supabase" : "mock";
}

/**
 * Returns true when the app is running in mock/demo mode.
 * Use this in UI to show demo banners or quick-login buttons.
 */
export function isMockMode(): boolean {
  return getDataMode() === "mock";
}
