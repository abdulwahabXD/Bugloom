import { NextResponse } from "next/server";
import { resolveShareLink } from "@/lib/store";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const password = request.headers.get("x-share-password") ?? undefined;
  const result = resolveShareLink(token, password);

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Share link not found." }, { status: 404 });
  }
  if (result.status === "revoked") {
    return NextResponse.json({ error: "This share link has been revoked." }, { status: 410 });
  }
  if (result.status === "expired") {
    return NextResponse.json({ error: "This share link has expired." }, { status: 410 });
  }
  if (result.status === "password_required" || result.status === "invalid_password") {
    return NextResponse.json({ error: result.status, passwordRequired: true }, { status: 401 });
  }

  return NextResponse.json(result);
}
