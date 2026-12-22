import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getProjectForUser, listInvestigationsForProject, upsertInvestigation } from "@/lib/store";

const UpsertSchema = z.object({
  sessionId: z.string().optional(),
  issueId: z.string().optional(),
  title: z.string().min(2).max(160),
  notes: z.string().max(8000),
  resolutionSummary: z.string().max(2000).optional(),
  externalRef: z.string().max(120).optional(),
  status: z.enum(["open", "investigating", "resolved", "ignored"]).default("investigating"),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const project = getProjectForUser(projectId, user.id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  return NextResponse.json({ investigations: listInvestigationsForProject(projectId) });
}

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
  const parsed = UpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid investigation payload" }, { status: 400 });
  }

  const investigation = upsertInvestigation({ projectId, ...parsed.data });
  return NextResponse.json({ investigation });
}
