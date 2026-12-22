import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteSession, getProjectForUser, getSessionDetail } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string; sessionId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId, sessionId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const detail = getSessionDetail(projectId, sessionId);
  if (!detail) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  return NextResponse.json(detail);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ projectId: string; sessionId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId, sessionId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const ok = deleteSession(projectId, sessionId);
  if (!ok) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
