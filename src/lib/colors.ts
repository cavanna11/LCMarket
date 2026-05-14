// ───────────────────────────────────────────────────────────────
// Mapeo de nombres de color (en castellano) a representación visual.
// Soporta colores combinados con "/" → degradado lineal.
// Si no encuentra match, devuelve un fallback neutro.
// ───────────────────────────────────────────────────────────────

const COLOR_HEX: Record<string, string> = {
  // Básicos
  blanco: "#ffffff",
  negro: "#1a1a1a",
  gris: "#9ca3af",
  "gris claro": "#d1d5db",
  "gris oscuro": "#4b5563",
  plata: "#c0c0c0",
  dorado: "#d4af37",

  // Azules
  azul: "#3b82f6",
  "azul marino": "#1e3a8a",
  "azul claro": "#7dd3fc",
  celeste: "#7dd3fc",
  turquesa: "#14b8a6",
  marino: "#1e3a8a",

  // Verdes
  verde: "#22c55e",
  "verde oscuro": "#166534",
  "verde claro": "#86efac",
  oliva: "#7a8c3a",
  menta: "#a7f3d0",

  // Cálidos
  rojo: "#ef4444",
  bordó: "#7f1d1d",
  bordo: "#7f1d1d",
  vino: "#7f1d1d",
  coral: "#f97171",
  rosa: "#f472b6",
  fucsia: "#d946ef",
  naranja: "#fb923c",
  mostaza: "#eab308",
  amarillo: "#facc15",

  // Tierras
  marrón: "#92400e",
  marron: "#92400e",
  café: "#92400e",
  cafe: "#92400e",
  beige: "#e9d8a6",
  crema: "#fef3c7",
  arena: "#f5deb3",
  natural: "#f5deb3",
  crudo: "#f1ead0",
  suela: "#a06a3a",
  camel: "#c19a6b",
  carey: "#7a4a1f",

  // Otros
  violeta: "#8b5cf6",
  morado: "#a855f7",
  lila: "#c4b5fd",
};

const FALLBACK = "#94a3b8"; // gris azulado neutro

function normalize(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function getColorHex(name: string | null | undefined): string {
  if (!name) return FALLBACK;
  const key = normalize(name);
  return COLOR_HEX[key] ?? FALLBACK;
}

/**
 * Devuelve un valor de `background` CSS (hex o degradado) para un nombre de color.
 * Soporta combos como "Azul/Naranja" → linear-gradient.
 */
export function getColorStyle(name: string | null | undefined): string {
  if (!name) return FALLBACK;

  if (name.includes("/")) {
    const parts = name.split("/").map((p) => getColorHex(p));
    if (parts.length === 2) {
      return `linear-gradient(135deg, ${parts[0]} 0%, ${parts[0]} 49%, ${parts[1]} 51%, ${parts[1]} 100%)`;
    }
    // 3+: degradado
    return `linear-gradient(135deg, ${parts.join(", ")})`;
  }

  return getColorHex(name);
}

/**
 * Indica si un color debería usar un borde extra para verse contra fondos claros.
 * (blancos, cremas y similares).
 */
export function needsBorder(name: string | null | undefined): boolean {
  if (!name) return false;
  const key = normalize(name);
  return [
    "blanco",
    "crema",
    "natural",
    "crudo",
    "beige",
    "arena",
    "menta",
    "lila",
    "celeste",
    "amarillo",
  ].includes(key);
}
