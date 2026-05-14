import { NextResponse, type NextRequest } from "next/server";
import { isMockMode } from "@/lib/config";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      whatsapp_number,
      instagram_url,
      email,
      categories,
      profile_image_url,
      city,
    } = body;

    if (isMockMode()) {
      const { store } = await import("@/lib/mock/store");
      // In mock mode we need the entrepreneur id — get from body or use session
      const entrepreneurId = body.entrepreneur_id;
      if (!entrepreneurId) {
        return NextResponse.json(
          { error: "entrepreneur_id requerido en mock mode" },
          { status: 400 }
        );
      }

      const updated = store.updateEntrepreneur(entrepreneurId, {
        name,
        description,
        whatsapp_number,
        instagram_url: instagram_url || null,
        email,
        categories,
        profile_image_url: profile_image_url || null,
        city,
      });

      if (!updated) {
        return NextResponse.json(
          { error: "Emprendimiento no encontrado" },
          { status: 404 }
        );
      }

      return NextResponse.json({ data: updated });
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

    // Get entrepreneur for this user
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

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (whatsapp_number !== undefined)
      updateData.whatsapp_number = whatsapp_number;
    if (instagram_url !== undefined) updateData.instagram_url = instagram_url;
    if (email !== undefined) updateData.email = email;
    if (categories !== undefined) updateData.categories = categories;
    if (profile_image_url !== undefined)
      updateData.profile_image_url = profile_image_url;
    if (city !== undefined) updateData.city = city;

    const { data, error } = await supabase
      .from("entrepreneurs")
      .update(updateData)
      .eq("id", entrepreneur.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("POST /api/entrepreneur/update error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
