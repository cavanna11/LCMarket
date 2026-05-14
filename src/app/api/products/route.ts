import { NextResponse, type NextRequest } from "next/server";
import { isMockMode } from "@/lib/config";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const pageSize = Math.min(
      parseInt(searchParams.get("pageSize") || "20", 10),
      50
    );
    const category = searchParams.get("category");
    const subcategory = searchParams.get("subcategory");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort");
    const entrepreneurId = searchParams.get("entrepreneur_id");

    if (isMockMode()) {
      // Use mock store
      const { store } = await import("@/lib/mock/store");
      const result = store.listProducts({
        category: category || undefined,
        subcategory: subcategory || undefined,
        search: search || undefined,
        sort: (sort as "price_asc" | "price_desc" | "newest") || undefined,
        entrepreneur_id: entrepreneurId || undefined,
        page,
        pageSize,
      });
      return NextResponse.json({
        data: result.items,
        count: result.total,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.totalPages,
      });
    }

    // Supabase mode
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("products")
      .select(
        `*, entrepreneur:entrepreneurs!inner(id, name, slug, whatsapp_number, instagram_url, profile_image_url)`,
        { count: "exact" }
      )
      .eq("is_active", true);

    if (category) query = query.eq("category", category);
    if (subcategory) query = query.eq("subcategory", subcategory);
    if (entrepreneurId) query = query.eq("entrepreneur_id", entrepreneurId);
    if (search) {
      query = query.or(
        `name.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`
      );
    }

    switch (sort) {
      case "price_asc":
        query = query.order("price", { ascending: true, nullsFirst: false });
        break;
      case "price_desc":
        query = query.order("price", { ascending: false, nullsFirst: false });
        break;
      case "newest":
      default:
        query = query.order("created_at", { ascending: false });
    }

    const { data, count, error } = await query.range(from, to);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      data,
      count: count || 0,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize),
    });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, price, category, subcategory, image_url, image_urls } = body;

    if (!name || !category) {
      return NextResponse.json(
        { error: "Nombre y categoría son requeridos" },
        { status: 400 }
      );
    }

    if (isMockMode()) {
      // Use mock store — get user from mock auth cookie
      const { store } = await import("@/lib/mock/store");

      // In mock mode, we need the entrepreneur_id from the request or auto-detect
      // The client sends it directly in mock mode, or we use a fallback
      const entrepreneurId = body.entrepreneur_id;
      if (!entrepreneurId) {
        // Fallback: use the first active entrepreneur
        const ents = store.listEntrepreneurs();
        if (ents.length === 0) {
          return NextResponse.json(
            { error: "No se encontró emprendimiento" },
            { status: 404 }
          );
        }
        body.entrepreneur_id = ents[0].id;
      }

      const product = store.createProduct({
        entrepreneur_id: body.entrepreneur_id,
        name,
        description: description || "",
        price: price ? parseFloat(price) : null,
        category,
        subcategory: subcategory || null,
        image_url: image_url || null,
        image_urls: image_urls || [],
      });

      return NextResponse.json({ data: product }, { status: 201 });
    }

    // Supabase mode
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { data: entrepreneur } = await supabase
      .from("entrepreneurs")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!entrepreneur) {
      return NextResponse.json(
        { error: "Emprendimiento no encontrado" },
        { status: 404 }
      );
    }

    const { data, error } = await supabase
      .from("products")
      .insert({
        entrepreneur_id: entrepreneur.id,
        name,
        slug:
          slug ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        description,
        price: price ? parseFloat(price) : null,
        category,
        subcategory,
        image_url,
        image_urls: image_urls || [],
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
