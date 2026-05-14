// NOTE: No "use client" directive — this module is safe to import in API routes.
// React hooks are in ./hooks.ts (client-only).

import {
  seedCategories,
  seedEntrepreneurs,
  seedProducts,
  seedUsers,
  seedVariants,
} from "./seed";
import type {
  CategoryRow,
  DemoUser,
  EntrepreneurRow,
  EntrepreneurStatus,
  EntrepreneurWithProducts,
  ProductFilters,
  ProductFull,
  ProductRow,
  ProductVariantRow,
  ProductWithEntrepreneur,
} from "./types";

// ───────────────────────────────────────────────────────────────
// PERSISTENCIA EN LOCALSTORAGE
// ───────────────────────────────────────────────────────────────
// Estrategia: arrancamos del seed. El primer cambio "congela" todo el dataset
// a localStorage. Cualquier lectura posterior sale de localStorage.
// Si el browser no soporta localStorage (o estamos en SSR) trabajamos
// en memoria sobre el seed.
// ───────────────────────────────────────────────────────────────

const KEYS = {
  cats: "lcmarket.categories.v1",
  ents: "lcmarket.entrepreneurs.v1",
  prods: "lcmarket.products.v1",
  vars: "lcmarket.variants.v1",
  users: "lcmarket.users.v1",
  reset: "lcmarket.reset.v1",
} as const;

const isBrowser = () => typeof window !== "undefined";

function readKey<T>(key: string, fallback: T[]): T[] {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T[];
  } catch {
    return fallback;
  }
}

function writeKey<T>(key: string, value: T[]) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    // Notify listeners in same tab
    window.dispatchEvent(new Event("lcmarket:store-update"));
  } catch {
    // ignore
  }
}

// Memoria en runtime (cache live para evitar leer localStorage mil veces)
let _categories: CategoryRow[] | null = null;
let _entrepreneurs: EntrepreneurRow[] | null = null;
let _products: ProductRow[] | null = null;
let _variants: ProductVariantRow[] | null = null;
let _users: DemoUser[] | null = null;

function getCategories(): CategoryRow[] {
  if (!_categories) _categories = readKey(KEYS.cats, seedCategories);
  return _categories;
}
function getEntrepreneurs(): EntrepreneurRow[] {
  if (!_entrepreneurs) _entrepreneurs = readKey(KEYS.ents, seedEntrepreneurs);
  return _entrepreneurs;
}
function getProducts(): ProductRow[] {
  if (!_products) _products = readKey(KEYS.prods, seedProducts);
  return _products;
}
function getVariants(): ProductVariantRow[] {
  if (!_variants) _variants = readKey(KEYS.vars, seedVariants);
  return _variants;
}
function getUsers(): DemoUser[] {
  if (!_users) _users = readKey(KEYS.users, seedUsers);
  return _users;
}

function setCategories(v: CategoryRow[]) {
  _categories = v;
  writeKey(KEYS.cats, v);
}
function setEntrepreneurs(v: EntrepreneurRow[]) {
  _entrepreneurs = v;
  writeKey(KEYS.ents, v);
}
function setProducts(v: ProductRow[]) {
  _products = v;
  writeKey(KEYS.prods, v);
}
function setVariants(v: ProductVariantRow[]) {
  _variants = v;
  writeKey(KEYS.vars, v);
}
function setUsers(v: DemoUser[]) {
  _users = v;
  writeKey(KEYS.users, v);
}

export function resetStore() {
  if (!isBrowser()) return;
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  _categories = null;
  _entrepreneurs = null;
  _products = null;
  _variants = null;
  _users = null;
  window.dispatchEvent(new Event("lcmarket:store-update"));
}

// Helpers
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);

const uid = (prefix = "id") => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

// ───────────────────────────────────────────────────────────────
// QUERIES PÚBLICAS
// ───────────────────────────────────────────────────────────────

export const store = {
  // ----- categorías -----
  listCategories(): CategoryRow[] {
    return getCategories().slice().sort((a, b) => a.order_priority - b.order_priority);
  },
  getCategoryBySlug(slug: string): CategoryRow | null {
    return getCategories().find((c) => c.slug === slug) ?? null;
  },

  // ----- emprendimientos -----
  listEntrepreneurs(opts: { includeInactive?: boolean } = {}): EntrepreneurRow[] {
    const all = getEntrepreneurs();
    if (opts.includeInactive) return all.slice();
    return all.filter((e) => e.status === "active");
  },
  getEntrepreneurBySlug(slug: string): EntrepreneurRow | null {
    return getEntrepreneurs().find((e) => e.slug === slug) ?? null;
  },
  getEntrepreneurById(id: string): EntrepreneurRow | null {
    return getEntrepreneurs().find((e) => e.id === id) ?? null;
  },
  getEntrepreneurByUserId(userId: string): EntrepreneurRow | null {
    return getEntrepreneurs().find((e) => e.user_id === userId) ?? null;
  },
  getEntrepreneurWithProducts(slug: string): EntrepreneurWithProducts | null {
    const ent = store.getEntrepreneurBySlug(slug);
    if (!ent) return null;
    const products = getProducts().filter(
      (p) => p.entrepreneur_id === ent.id && p.is_active
    );
    return { ...ent, products };
  },
  updateEntrepreneur(id: string, patch: Partial<EntrepreneurRow>): EntrepreneurRow | null {
    const all = getEntrepreneurs();
    const idx = all.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const updated = {
      ...all[idx],
      ...patch,
      id: all[idx].id,
      updated_at: new Date().toISOString(),
      is_active: patch.status ? patch.status === "active" : all[idx].is_active,
    };
    const next = [...all];
    next[idx] = updated;
    setEntrepreneurs(next);
    return updated;
  },
  setEntrepreneurStatus(id: string, status: EntrepreneurStatus) {
    return store.updateEntrepreneur(id, {
      status,
      is_active: status === "active",
    });
  },
  deleteEntrepreneur(id: string) {
    setEntrepreneurs(getEntrepreneurs().filter((e) => e.id !== id));
    setProducts(getProducts().filter((p) => p.entrepreneur_id !== id));
    setVariants(getVariants().filter((v) =>
      getProducts().some((p) => p.id === v.product_id)
    ));
  },
  createEntrepreneur(input: {
    name: string;
    email: string;
    whatsapp_number: string;
    user_id: string;
  }): EntrepreneurRow {
    const slug = `${slugify(input.name)}-${Math.random().toString(36).slice(2, 6)}`;
    const ent: EntrepreneurRow = {
      id: uid("ent"),
      user_id: input.user_id,
      name: input.name,
      slug,
      description: "",
      profile_image_url: null,
      cover_image_url: null,
      instagram_url: null,
      whatsapp_number: input.whatsapp_number,
      email: input.email,
      categories: [],
      city: "Partido de la Costa",
      status: "active",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setEntrepreneurs([ent, ...getEntrepreneurs()]);
    return ent;
  },

  // ----- productos -----
  listProducts(filters: ProductFilters = {}): {
    items: ProductWithEntrepreneur[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  } {
    const ents = getEntrepreneurs();
    const activeEnts = new Set(ents.filter((e) => e.status === "active").map((e) => e.id));

    let products = getProducts().filter(
      (p) => p.is_active && activeEnts.has(p.entrepreneur_id)
    );

    if (filters.category) {
      products = products.filter((p) => p.category === filters.category);
    }
    if (filters.subcategory) {
      products = products.filter((p) => p.subcategory === filters.subcategory);
    }
    if (filters.entrepreneur_id) {
      products = products.filter((p) => p.entrepreneur_id === filters.entrepreneur_id);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description ?? "").toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.subcategory ?? "").toLowerCase().includes(q)
      );
    }

    switch (filters.sort) {
      case "price_asc":
        products.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
        break;
      case "price_desc":
        products.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
        break;
      case "newest":
      default:
        products.sort((a, b) => b.created_at.localeCompare(a.created_at));
    }

    const pageSize = filters.pageSize ?? 20;
    const page = filters.page ?? 1;
    const total = products.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;
    const slice = products.slice(start, start + pageSize);

    const items: ProductWithEntrepreneur[] = slice.map((p) => {
      const ent = ents.find((e) => e.id === p.entrepreneur_id);
      return {
        ...p,
        entrepreneur: ent
          ? {
              id: ent.id,
              name: ent.name,
              slug: ent.slug,
              whatsapp_number: ent.whatsapp_number,
              instagram_url: ent.instagram_url,
              profile_image_url: ent.profile_image_url,
              status: ent.status,
            }
          : {
              id: "",
              name: "Emprendimiento",
              slug: "",
              whatsapp_number: "",
              instagram_url: null,
              profile_image_url: null,
              status: "active" as const,
            },
      };
    });

    return { items, total, page, pageSize, totalPages };
  },
  getProductFull(entrepreneurSlug: string, productSlug: string): ProductFull | null {
    const ent = store.getEntrepreneurBySlug(entrepreneurSlug);
    if (!ent || ent.status !== "active") return null;
    const product = getProducts().find(
      (p) =>
        p.entrepreneur_id === ent.id &&
        p.slug === productSlug &&
        p.is_active
    );
    if (!product) return null;
    const variants = getVariants().filter((v) => v.product_id === product.id);
    return { ...product, entrepreneur: ent, variants };
  },
  getProductById(id: string): (ProductRow & { variants: ProductVariantRow[] }) | null {
    const product = getProducts().find((p) => p.id === id);
    if (!product) return null;
    const variants = getVariants().filter((v) => v.product_id === product.id);
    return { ...product, variants };
  },
  createProduct(input: {
    entrepreneur_id: string;
    name: string;
    description?: string;
    price?: number | null;
    category: string;
    subcategory?: string | null;
    image_url?: string | null;
    image_urls?: string[];
    is_active?: boolean;
    variants?: { size?: string | null; color?: string | null; stock_status?: ProductVariantRow["stock_status"] }[];
  }): ProductRow {
    const baseSlug = slugify(input.name) || `producto-${Math.random().toString(36).slice(2, 6)}`;
    // garantizar único por emprendimiento
    let slug = baseSlug;
    let counter = 2;
    const existing = getProducts().filter((p) => p.entrepreneur_id === input.entrepreneur_id);
    while (existing.some((p) => p.slug === slug)) {
      slug = `${baseSlug}-${counter++}`;
    }
    const product: ProductRow = {
      id: uid("prd"),
      entrepreneur_id: input.entrepreneur_id,
      name: input.name,
      slug,
      description: input.description ?? "",
      price: input.price ?? null,
      category: input.category,
      subcategory: input.subcategory ?? null,
      image_url: input.image_url ?? null,
      image_urls: input.image_urls && input.image_urls.length ? input.image_urls : null,
      is_active: input.is_active ?? true,
      views: 0,
      whatsapp_clicks: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setProducts([product, ...getProducts()]);
    if (input.variants?.length) {
      const newVars: ProductVariantRow[] = input.variants.map((v) => ({
        id: uid("var"),
        product_id: product.id,
        size: v.size ?? null,
        color: v.color ?? null,
        stock_status: v.stock_status ?? "available",
        created_at: new Date().toISOString(),
      }));
      setVariants([...getVariants(), ...newVars]);
    }
    return product;
  },
  updateProduct(
    id: string,
    patch: Partial<ProductRow> & {
      variants?: { size?: string | null; color?: string | null; stock_status?: ProductVariantRow["stock_status"] }[];
    }
  ): ProductRow | null {
    const all = getProducts();
    const idx = all.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const { variants: nextVariants, ...rest } = patch;
    const updated: ProductRow = {
      ...all[idx],
      ...rest,
      id: all[idx].id,
      updated_at: new Date().toISOString(),
    };
    const next = [...all];
    next[idx] = updated;
    setProducts(next);
    if (nextVariants) {
      const others = getVariants().filter((v) => v.product_id !== id);
      const fresh: ProductVariantRow[] = nextVariants.map((v) => ({
        id: uid("var"),
        product_id: id,
        size: v.size ?? null,
        color: v.color ?? null,
        stock_status: v.stock_status ?? "available",
        created_at: new Date().toISOString(),
      }));
      setVariants([...others, ...fresh]);
    }
    return updated;
  },
  deleteProduct(id: string) {
    setProducts(getProducts().filter((p) => p.id !== id));
    setVariants(getVariants().filter((v) => v.product_id !== id));
  },
  recordView(productId: string) {
    const all = getProducts();
    const idx = all.findIndex((p) => p.id === productId);
    if (idx === -1) return;
    const next = [...all];
    next[idx] = { ...next[idx], views: next[idx].views + 1 };
    setProducts(next);
  },
  recordWhatsappClick(productId?: string, entrepreneurId?: string) {
    if (productId) {
      const all = getProducts();
      const idx = all.findIndex((p) => p.id === productId);
      if (idx !== -1) {
        const next = [...all];
        next[idx] = { ...next[idx], whatsapp_clicks: next[idx].whatsapp_clicks + 1 };
        setProducts(next);
      }
    }
  },

  // ----- usuarios -----
  listUsers(): DemoUser[] {
    return getUsers().slice();
  },
  getUserByEmail(email: string): DemoUser | null {
    return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  },
  getUserById(id: string): DemoUser | null {
    return getUsers().find((u) => u.id === id) ?? null;
  },
  createUser(input: { email: string; password: string; name: string; role?: "entrepreneur" }): DemoUser {
    const user: DemoUser = {
      id: uid("usr"),
      email: input.email,
      password: input.password,
      name: input.name,
      role: input.role ?? "entrepreneur",
    };
    setUsers([user, ...getUsers()]);
    return user;
  },
  deleteUser(id: string) {
    setUsers(getUsers().filter((u) => u.id !== id));
  },
};

