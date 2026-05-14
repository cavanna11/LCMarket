import { NextResponse } from "next/server";
import { isMockMode } from "@/lib/config";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/admin/dashboard";

  if (isMockMode()) {
    // In mock mode, just redirect
    return NextResponse.redirect(`${origin}${next}`);
  }

  if (code) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Auth error — redirect to login with error
  return NextResponse.redirect(
    `${origin}/auth/login?error=auth_callback_error`
  );
}
