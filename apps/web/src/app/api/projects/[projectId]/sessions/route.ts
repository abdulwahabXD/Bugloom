import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getProjectForUser, listSessionsForProject } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const sessions = listSessionsForProject(projectId);
  return NextResponse.json({ sessions });
}
