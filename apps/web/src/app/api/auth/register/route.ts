import { NextResponse } from "next/server";
import { z } from "zod";
import { createSessionCookieHeader } from "@/lib/auth";
import { registerUser } from "@/lib/store";

const RegisterSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(80),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Name, valid email, and password (8+ chars) are required." },
      { status: 400 }
    );
  }

  const { user, error } = registerUser(parsed.data);
  if (error || !user) {
    return NextResponse.json({ error: error ?? "Registration failed." }, { status: 409 });
  }

  const response = NextResponse.json(
    { user: { id: user.id, email: user.email, name: user.name } },
    { status: 201 }
  );
  response.cookies.set(createSessionCookieHeader(user.id));
  return response;
}
