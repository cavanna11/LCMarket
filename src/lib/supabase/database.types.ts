/**
 * TypeScript types matching the Supabase database schema.
 * Generated from supabase/schema.sql.
 *
 * These types are used when running in Supabase mode.
 * In mock mode, we use the compatible types from @/lib/mock/types.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          icon_name: string | null;
          order_priority: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          icon_name?: string | null;
          order_priority?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          icon_name?: string | null;
          order_priority?: number;
          created_at?: string;
        };
      };
      entrepreneurs: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          slug: string;
          description: string | null;
          profile_image_url: string | null;
          instagram_url: string | null;
          whatsapp_number: string;
          email: string | null;
          categories: string[];
          city: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          name: string;
          slug: string;
          description?: string | null;
          profile_image_url?: string | null;
          instagram_url?: string | null;
          whatsapp_number: string;
          email?: string | null;
          categories?: string[];
          city?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          name?: string;
          slug?: string;
          description?: string | null;
          profile_image_url?: string | null;
          instagram_url?: string | null;
          whatsapp_number?: string;
          email?: string | null;
          categories?: string[];
          city?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          entrepreneur_id: string;
          name: string;
          slug: string;
          description: string | null;
          price: number | null;
          category: string;
          subcategory: string | null;
          image_url: string | null;
          image_urls: Json;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          entrepreneur_id: string;
          name: string;
          slug: string;
          description?: string | null;
          price?: number | null;
          category: string;
          subcategory?: string | null;
          image_url?: string | null;
          image_urls?: Json;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          entrepreneur_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          price?: number | null;
          category?: string;
          subcategory?: string | null;
          image_url?: string | null;
          image_urls?: Json;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          size: string | null;
          color: string | null;
          stock_status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          size?: string | null;
          color?: string | null;
          stock_status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          size?: string | null;
          color?: string | null;
          stock_status?: string;
          created_at?: string;
        };
      };
      page_analytics: {
        Row: {
          id: string;
          product_id: string | null;
          entrepreneur_id: string | null;
          event_type: string | null;
          user_session_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id?: string | null;
          entrepreneur_id?: string | null;
          event_type?: string | null;
          user_session_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string | null;
          entrepreneur_id?: string | null;
          event_type?: string | null;
          user_session_id?: string | null;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
