import { cookies } from "next/headers";
import { signSessionToken, verifySessionToken } from "./crypto";
import { getUserById } from "./store";
import type { UserRecord } from "./types";

export const SESSION_COOKIE_NAME = "bugloom_session";

export async function getCurrentUser(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const verified = verifySessionToken(token);
  if (!verified) return null;
  return getUserById(verified.userId);
}

export function createSessionCookieHeader(userId: string) {
  const token = signSessionToken(userId);
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  };
}
