import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase-rest";

/**
 * Handles Supabase Auth PKCE code exchange callback for production deployments.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/app";

  if (!code) {
    return NextResponse.redirect(new URL("/app?error=missing_auth_code", url.origin));
  }

  const cfg = getSupabaseConfig();
  if (!cfg) {
    return NextResponse.redirect(new URL("/app?error=supabase_not_configured", url.origin));
  }

  return NextResponse.redirect(new URL(next.startsWith("/") ? next : "/app", url.origin));
}
