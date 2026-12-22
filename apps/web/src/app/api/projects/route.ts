import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { createProject, listProjectsForUser } from "@/lib/store";

const CreateProjectSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(400).optional(),
  environment: z.string().min(1).max(40).optional(),
  allowedDomains: z.array(z.string().min(1)).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const projects = listProjectsForUser(user.id);
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = CreateProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid project name is required." },
      { status: 400 }
    );
  }

  const created = createProject({
    ownerId: user.id,
    ...parsed.data,
  });

  return NextResponse.json(created, { status: 201 });
}
