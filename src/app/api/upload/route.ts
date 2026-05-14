import { NextResponse, type NextRequest } from "next/server";
import { isMockMode } from "@/lib/config";

// Placeholder images for mock mode uploads
const MOCK_IMAGES = [
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=500&h=500&fit=crop",
  "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500&h=500&fit=crop",
  "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=500&h=500&fit=crop",
  "https://images.unsplash.com/photo-1434389677669-e08b4cda3a56?w=500&h=500&fit=crop",
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=500&fit=crop",
];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No se recibió archivo" },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Tipo de archivo no permitido. Usa JPG, PNG, WebP o GIF." },
        { status: 400 }
      );
    }

    // Max 5MB
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Archivo demasiado grande (máx 5MB)" },
        { status: 400 }
      );
    }

    if (isMockMode()) {
      // In mock mode, return a random placeholder image
      const randomUrl =
        MOCK_IMAGES[Math.floor(Math.random() * MOCK_IMAGES.length)];
      return NextResponse.json({ url: randomUrl });
    }

    // Supabase mode — upload to Supabase Storage
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const ext = file.name.split(".").pop() || "jpg";
    const fileName = `${user.id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("product-images").getPublicUrl(fileName);

    return NextResponse.json({ url: publicUrl });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
