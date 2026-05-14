// Tipos del dominio — compatibles con el esquema previsto para Supabase

export type EntrepreneurStatus = "active" | "paused" | "deleted";

export type EntrepreneurRow = {
  id: string;
  user_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  profile_image_url: string | null;
  cover_image_url: string | null;
  instagram_url: string | null;
  whatsapp_number: string;
  email: string | null;
  categories: string[];
  city: string;
  status: EntrepreneurStatus;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductRow = {
  id: string;
  entrepreneur_id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | null;
  category: string;
  subcategory: string | null;
  image_url: string | null;
  image_urls: string[] | null;
  is_active: boolean;
  views: number;
  whatsapp_clicks: number;
  created_at: string;
  updated_at: string;
};

export type ProductVariantRow = {
  id: string;
  product_id: string;
  size: string | null;
  color: string | null;
  stock_status: "available" | "low" | "out_of_stock";
  created_at: string;
};

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_name: string | null;
  order_priority: number;
  subcategories: { name: string; slug: string }[];
  created_at: string;
};

export type UserRole = "guest" | "entrepreneur" | "superadmin";

export type DemoUser = {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  entrepreneur_id?: string;
  avatar_url?: string;
};

export type ProductWithEntrepreneur = ProductRow & {
  entrepreneur: Pick<
    EntrepreneurRow,
    "id" | "name" | "slug" | "whatsapp_number" | "instagram_url" | "profile_image_url" | "status"
  >;
};

export type ProductWithVariants = ProductRow & {
  variants: ProductVariantRow[];
};

export type ProductFull = ProductRow & {
  entrepreneur: EntrepreneurRow;
  variants: ProductVariantRow[];
};

export type EntrepreneurWithProducts = EntrepreneurRow & {
  products: ProductRow[];
};

export type ProductFilters = {
  category?: string;
  subcategory?: string;
  search?: string;
  sort?: "price_asc" | "price_desc" | "newest" | "relevance";
  entrepreneur_id?: string;
  page?: number;
  pageSize?: number;
};

export type AuthSession = {
  user: DemoUser;
  impersonating?: DemoUser;
} | null;
