import { NextResponse, type NextRequest } from "next/server";
import { isMockMode } from "@/lib/config";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { id: productId } = await context.params;
    const body = await request.json();
    const { variants } = body;

    if (!Array.isArray(variants)) {
      return NextResponse.json(
        { error: "Formato inválido" },
        { status: 400 }
      );
    }

    if (isMockMode()) {
      const { store } = await import("@/lib/mock/store");
      // Update product with new variants
      store.updateProduct(productId, { variants });
      const updated = store.getProductById(productId);
      return NextResponse.json({ data: updated?.variants ?? [] });
    }

    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Delete existing variants and insert new ones (batch upsert)
    await supabase
      .from("product_variants")
      .delete()
      .eq("product_id", productId);

    if (variants.length > 0) {
      const variantsToInsert = variants.map(
        (v: { size?: string; color?: string; stock_status?: string }) => ({
          product_id: productId,
          size: v.size || null,
          color: v.color || null,
          stock_status: v.stock_status || "available",
        })
      );

      const { error } = await supabase
        .from("product_variants")
        .insert(variantsToInsert);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    // Fetch updated variants
    const { data } = await supabase
      .from("product_variants")
      .select("*")
      .eq("product_id", productId);

    return NextResponse.json({ data });
  } catch (err) {
    console.error("POST /api/products/[id]/variants error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
