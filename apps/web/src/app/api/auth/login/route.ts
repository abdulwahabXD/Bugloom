import { NextResponse } from "next/server";
import { z } from "zod";
import { createSessionCookieHeader } from "@/lib/auth";
import { authenticateUser } from "@/lib/store";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid email and password are required." }, { status: 400 });
  }

  const user = authenticateUser(parsed.data.email, parsed.data.password);
  if (!user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const response = NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name },
  });
  response.cookies.set(createSessionCookieHeader(user.id));
  return response;
}
