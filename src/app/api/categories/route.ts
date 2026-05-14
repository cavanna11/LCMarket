import { NextResponse } from "next/server";
import { isMockMode } from "@/lib/config";

export async function GET() {
  try {
    if (isMockMode()) {
      const { store } = await import("@/lib/mock/store");
      const data = store.listCategories();
      return NextResponse.json({ data });
    }

    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("order_priority", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("GET /api/categories error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
