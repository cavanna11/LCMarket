// Re-export mock types for backward compatibility
export * from "@/lib/mock/types";

// Also export database types for Supabase mode
export type { Database } from "./database.types";
