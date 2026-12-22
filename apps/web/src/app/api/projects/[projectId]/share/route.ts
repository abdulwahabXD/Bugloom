import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { createShareLink, getProjectForUser, revokeShareLink } from "@/lib/store";

const CreateShareSchema = z.object({
  investigationId: z.string().min(1),
  expiresInHours: z.number().int().min(1).max(720).optional(),
  password: z.string().min(4).max(64).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const parsed = CreateShareSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid share link options" }, { status: 400 });
  }

  const link = createShareLink({ projectId, ...parsed.data });
  if (!link) return NextResponse.json({ error: "Investigation not found" }, { status: 404 });
  return NextResponse.json({ shareLink: link }, { status: 201 });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const linkId = new URL(request.url).searchParams.get("linkId") ?? "";
  const ok = revokeShareLink(projectId, linkId);
  if (!ok) return NextResponse.json({ error: "Share link not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
