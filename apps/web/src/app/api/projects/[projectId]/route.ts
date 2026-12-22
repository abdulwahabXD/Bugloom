import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getProjectForUser, listProjectApiKeys, rotateIngestKey, updateProjectSettings } from "@/lib/store";

const PatchProjectSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  description: z.string().max(400).optional(),
  environment: z.string().min(1).max(40).optional(),
  allowedDomains: z.array(z.string().min(1)).optional(),
  retentionDays: z.number().int().min(1).max(365).optional(),
  maskAllInputs: z.boolean().optional(),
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

  const apiKeys = listProjectApiKeys(projectId, user.id);
  return NextResponse.json({ project, apiKeys });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const body = await request.json().catch(() => null);
  const parsed = PatchProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project settings" }, { status: 400 });
  }

  const updated = updateProjectSettings(projectId, user.id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Project not found or read-only demo" }, { status: 404 });
  }
  return NextResponse.json({ project: updated });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const body = (await request.json().catch(() => ({}))) as { name?: string };
  const rotated = rotateIngestKey(projectId, user.id, body.name);
  if (!rotated) {
    return NextResponse.json({ error: "Project not found or read-only demo" }, { status: 404 });
  }
  return NextResponse.json(rotated, { status: 201 });
}
