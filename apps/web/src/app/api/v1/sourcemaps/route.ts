import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { listSourceMaps, saveSourceMap } from "@/lib/sourcemaps";
import { getProjectForUser } from "@/lib/store";

const UploadSourceMapSchema = z.object({
  projectId: z.string().min(1),
  release: z.string().min(1).max(128),
  fileUrl: z.string().min(1).max(1024),
  map: z.object({
    version: z.literal(3),
    sources: z.array(z.string()).optional(),
    mappings: z.string(),
  }),
});

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projectId = new URL(request.url).searchParams.get("projectId") ?? "";
  const project = getProjectForUser(projectId, user.id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  return NextResponse.json({ sourceMaps: listSourceMaps(projectId) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = UploadSourceMapSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid source map payload" }, { status: 400 });
  }

  const project = getProjectForUser(parsed.data.projectId, user.id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const record = saveSourceMap(parsed.data);
  return NextResponse.json({ sourceMap: record }, { status: 201 });
}
